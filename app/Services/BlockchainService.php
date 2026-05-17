<?php

namespace App\Services;

use App\Models\Evidence;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class BlockchainService
{
    private string $rpcUrl;
    private string $chainId;
    private string $contractAddress;
    private string $walletAddress;
    private string $privateKey;

    // Selectors computed via ethers.id()
    private const SEL_REGISTER_EVIDENCE = '0xe15f44c9'; // registerEvidence(string,string,bytes32,string)
    private const SEL_VERIFY_EVIDENCE   = '0xda0fd286'; // verifyEvidence(string,bytes32)
    private const SEL_IS_REGISTERED     = '0xc822d7f0'; // isRegistered(string)
    private const SEL_GET_EVIDENCE      = '0xb16c6ee7'; // getEvidence(string)

    // RPC timeouts (seconds). Keep tight enough that an unreachable node
    // doesn't freeze the upload/verify request indefinitely.
    private const RPC_CONNECT_TIMEOUT = 3;
    private const RPC_REQUEST_TIMEOUT = 15;

    public function __construct()
    {
        $this->rpcUrl          = config('blockchain.rpc_url');
        $this->chainId         = config('blockchain.chain_id');
        $this->contractAddress = config('blockchain.contract_address');
        $this->walletAddress   = config('blockchain.wallet_address');
        $this->privateKey      = config('blockchain.private_key');
    }

    // ── Public API ────────────────────────────────────────────────────────────

    public function registerEvidence(Evidence $evidence): string
    {
        $this->assertContractDeployed();

        $hexHash  = $evidence->files[0]['sha256_hash'] ?? '';
        $fileHash = $this->hashToBytes32($hexHash);

        $txHash = $this->sendTransaction(
            $this->encodeRegisterEvidence(
                $evidence->evidence_number,
                $evidence->case_number,
                $fileHash,
                $evidence->category,
            )
        );

        Log::info('Evidence registered on blockchain', [
            'evidence_number' => $evidence->evidence_number,
            'tx_hash'         => $txHash,
        ]);

        return $txHash;
    }

    public function verifyEvidence(string $evidenceNumber, string $hexHash): bool
    {
        $this->assertContractDeployed();

        $fileHash = $this->hashToBytes32($hexHash);
        $callData = $this->encodeVerifyEvidence($evidenceNumber, $fileHash);
        $result   = $this->ethCall($callData);

        return hexdec(ltrim($result, '0x')) === 1;
    }

    public function isRegistered(string $evidenceNumber): bool
    {
        if (! $this->hasDeployedContract()) {
            return false;
        }

        $callData = self::SEL_IS_REGISTERED . $this->abiEncodeTuple([
            ['type' => 'string', 'value' => $evidenceNumber],
        ]);

        try {
            $result = $this->ethCall($callData);
            return hexdec(ltrim($result, '0x')) === 1;
        } catch (\Throwable $e) {
            return false;
        }
    }

    public function hasDeployedContract(): bool
    {
        if (empty($this->contractAddress)) {
            return false;
        }

        try {
            $code = $this->rpcCall('eth_getCode', [$this->contractAddress, 'latest']);
        } catch (\Throwable $e) {
            Log::warning('Unable to verify blockchain contract deployment', [
                'contract_address' => $this->contractAddress,
                'error'            => $e->getMessage(),
            ]);

            return false;
        }

        return is_string($code) && $code !== '0x' && $code !== '0x0';
    }

    private function assertContractDeployed(): void
    {
        if (! $this->hasDeployedContract()) {
            throw new RuntimeException(
                "No deployed EvidenceVault contract found at {$this->contractAddress} on {$this->rpcUrl}. " .
                'Deploy the contract and update BLOCKCHAIN_CONTRACT_ADDR before registering or verifying evidence.'
            );
        }
    }

    public function getTransactionReceipt(string $txHash): ?array
    {
        $response = Http::withHeaders(['Content-Type' => 'application/json'])
            ->connectTimeout(self::RPC_CONNECT_TIMEOUT)
            ->timeout(self::RPC_REQUEST_TIMEOUT)
            ->post($this->rpcUrl, [
                'jsonrpc' => '2.0',
                'method'  => 'eth_getTransactionReceipt',
                'params'  => [$txHash],
                'id'      => 1,
            ]);

        $result = $response->json('result');

        if (!$result) return null;

        $statusOk = hexdec($result['status']) === 1;

        return [
            'block_number' => hexdec($result['blockNumber']),
            'block_hash'   => $result['blockHash'],
            'gas_used'     => hexdec($result['gasUsed']),
            'status'       => $statusOk ? 'success' : 'failed',
        ];
    }

    // ── Transaction building ──────────────────────────────────────────────────

    private function sendTransaction(string $data): string
    {
        $nonce    = $this->getTransactionCount();
        $gasPrice = $this->getGasPrice();
        $gasLimit = '0x' . dechex(300000);

        $rawTx = $this->buildRawTransaction(
            nonce:    $nonce,
            gasPrice: $gasPrice,
            gasLimit: $gasLimit,
            to:       $this->contractAddress,
            data:     $data,
        );

        return $this->sendRawTransaction($rawTx);
    }

    private function encodeRegisterEvidence(
        string $evidenceNumber,
        string $caseNumber,
        string $fileHashBytes32,
        string $category,
    ): string {
        return self::SEL_REGISTER_EVIDENCE
            . $this->abiEncodeTuple([
                ['type' => 'string',  'value' => $evidenceNumber],
                ['type' => 'string',  'value' => $caseNumber],
                ['type' => 'bytes32', 'value' => $fileHashBytes32],
                ['type' => 'string',  'value' => $category],
            ]);
    }

    private function encodeVerifyEvidence(string $evidenceNumber, string $fileHashBytes32): string
    {
        return self::SEL_VERIFY_EVIDENCE . $this->abiEncodeTuple([
            ['type' => 'string',  'value' => $evidenceNumber],
            ['type' => 'bytes32', 'value' => $fileHashBytes32],
        ]);
    }

    // ── JSON-RPC helpers ──────────────────────────────────────────────────────

    private function getTransactionCount(): string
    {
        return $this->rpcCall('eth_getTransactionCount', [
            $this->walletAddress,
            'latest',
        ]);
    }

    private function getGasPrice(): string
    {
        return $this->rpcCall('eth_gasPrice', []);
    }

    private function ethCall(string $data): string
    {
        return $this->rpcCall('eth_call', [
            ['to' => $this->contractAddress, 'data' => $data],
            'latest',
        ]);
    }

    private function sendRawTransaction(string $signedTx): string
    {
        return $this->rpcCall('eth_sendRawTransaction', [$signedTx]);
    }

    private function rpcCall(string $method, array $params): string
    {
        try {
            $response = Http::withHeaders(['Content-Type' => 'application/json'])
                ->connectTimeout(self::RPC_CONNECT_TIMEOUT)
                ->timeout(self::RPC_REQUEST_TIMEOUT)
                ->post($this->rpcUrl, [
                    'jsonrpc' => '2.0',
                    'method'  => $method,
                    'params'  => $params,
                    'id'      => 1,
                ]);
        } catch (\Illuminate\Http\Client\ConnectionException $e) {
            throw new RuntimeException(
                "Cannot reach blockchain RPC at {$this->rpcUrl}: {$e->getMessage()}"
            );
        }

        if ($response->failed()) {
            throw new RuntimeException("RPC request failed: {$response->body()}");
        }

        $json = $response->json();

        if (isset($json['error'])) {
            throw new RuntimeException("RPC error: " . json_encode($json['error']));
        }

        return $json['result'];
    }

    // ── Transaction signing ───────────────────────────────────────────────────

    private function buildRawTransaction(
        string $nonce,
        string $gasPrice,
        string $gasLimit,
        string $to,
        string $data,
    ): string {
        $transaction = new \Web3p\EthereumTx\Transaction([
            'nonce'    => $nonce,
            'gasPrice' => $gasPrice,
            'gasLimit' => $gasLimit,
            'to'       => $to,
            'value'    => '0x0',
            'data'     => $data,
            'chainId'  => $this->chainId,
        ]);

        $privateKey = ltrim($this->privateKey, '0x');
        $signed     = $transaction->sign($privateKey);

        return '0x' . $signed;
    }

    // ── ABI encoding ──────────────────────────────────────────────────────────

    private function abiEncodeTuple(array $params): string
    {
        $headSize   = count($params) * 32;
        $heads      = '';
        $tails      = '';
        $tailOffset = $headSize;

        foreach ($params as $param) {
            if ($param['type'] === 'bytes32') {
                // Static — LEFT-padded (correct EVM ABI encoding)
                $heads .= str_pad(
                    ltrim($param['value'], '0x'),
                    64,
                    '0',
                    STR_PAD_LEFT  // ← LEFT pad, NOT right
                );
            } elseif ($param['type'] === 'string') {
                // Dynamic — head is offset, tail is length + data
                $heads      .= str_pad(dechex($tailOffset), 64, '0', STR_PAD_LEFT);
                $encoded     = $this->encodeString($param['value']);
                $tails      .= $encoded;
                $tailOffset += strlen($encoded) / 2;
            }
        }

        return $heads . $tails;
    }

    private function encodeString(string $value): string
    {
        $hex    = bin2hex($value);
        $length = strlen($value);
        $padded = str_pad($hex, (int)(ceil($length / 32) * 32) * 2, '0');

        return str_pad(dechex($length), 64, '0', STR_PAD_LEFT) . $padded;
    }

    private function hashToBytes32(string $hexHash): string
    {
        return '0x' . ltrim($hexHash, '0x');
    }
}
