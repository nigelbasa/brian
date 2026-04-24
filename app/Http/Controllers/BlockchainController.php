<?php

namespace App\Http\Controllers;

use App\Models\Evidence;
use App\Services\BlockchainService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class BlockchainController extends Controller
{
    public function __construct(private BlockchainService $blockchain) {}

    public function index(Request $request)
    {
        $search = trim($request->input('search', ''));

        // ── Fetch recent blocks from Anvil/RPC ────────────────────────────────
        $blocks      = [];
        $latestBlock = 0;

        try {
            // Get latest block number
            $response = Http::post(config('blockchain.rpc_url'), [
                'jsonrpc' => '2.0',
                'method'  => 'eth_blockNumber',
                'params'  => [],
                'id'      => 1,
            ]);
            $latestBlock = hexdec($response->json('result') ?? '0x0');

            // Fetch last 5 blocks
            $blockNumbers = range($latestBlock, max(0, $latestBlock - 4));
            foreach ($blockNumbers as $num) {
                $blockRes = Http::post(config('blockchain.rpc_url'), [
                    'jsonrpc' => '2.0',
                    'method'  => 'eth_getBlockByNumber',
                    'params'  => ['0x' . dechex($num), true],
                    'id'      => 1,
                ]);
                $block = $blockRes->json('result');
                if ($block) {
                    $blocks[] = [
                        'number'       => hexdec($block['number']),
                        'hash'         => $block['hash'],
                        'parent_hash'  => $block['parentHash'],
                        'timestamp'    => date('Y-m-d H:i:s', hexdec($block['timestamp'])),
                        'transactions' => count($block['transactions']),
                        'gas_used'     => hexdec($block['gasUsed']),
                        'gas_limit'    => hexdec($block['gasLimit']),
                    ];
                }
            }
        } catch (\Throwable $e) {
            Log::warning('Failed to fetch blockchain data', ['error' => $e->getMessage()]);
        }

        // ── Recent transactions from DB ────────────────────────────────────────
        $txQuery = Evidence::whereNotNull('blockchain_tx_hash')
            ->with('uploader')
            ->latest('blockchain_registered_at');

        if (!empty($search)) {
            $txQuery->where(function ($q) use ($search) {
                $q->where('blockchain_tx_hash', 'like', "%{$search}%")
                  ->orWhere('evidence_number',  'like', "%{$search}%")
                  ->orWhere('case_number',      'like', "%{$search}%");
            });
        }

        $transactions = $txQuery->take(10)->get()->map(fn ($e) => [
            'tx_hash'                  => $e->blockchain_tx_hash,
            'evidence_number'          => $e->evidence_number,
            'case_number'              => $e->case_number,
            'title'                    => $e->title,
            'from'                     => config('blockchain.wallet_address'),
            'to'                       => config('blockchain.contract_address'),
            'status'                   => 'confirmed',
            'blockchain_registered_at' => $e->blockchain_registered_at?->toISOString(),
            'uploader'                 => $e->uploader?->name ?? 'Unknown',
        ]);

        // ── Stats ─────────────────────────────────────────────────────────────
        $totalEvidence    = Evidence::whereNotNull('blockchain_tx_hash')->count();
        $totalTransactions = Evidence::whereNotNull('blockchain_tx_hash')->count();

        return inertia('blockchain/index', [
            'blocks'       => $blocks,
            'transactions' => $transactions,
            'stats'        => [
                'latest_block'      => $latestBlock,
                'total_transactions'=> $totalTransactions,
                'evidence_recorded' => $totalEvidence,
                'contract_address'  => config('blockchain.contract_address'),
                'network'           => 'NDFA Private Chain',
                'chain_id'          => config('blockchain.chain_id'),
            ],
            'search' => $search,
        ]);
    }
}
