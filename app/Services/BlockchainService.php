<?php

namespace App\Services;

use App\Models\Evidence;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

/**
 * BlockchainService
 *
 * Communicates with an EVM-compatible node (Infura, Alchemy, local Hardhat, etc.)
 * via JSON-RPC to register evidence on the EvidenceVault smart contract.
 *
 * Required .env keys:
 *   BLOCKCHAIN_RPC_URL        = https://polygon-mumbai.infura.io/v3/YOUR_KEY
 *   BLOCKCHAIN_CHAIN_ID       = 80001          (Mumbai testnet)
 *   BLOCKCHAIN_CONTRACT_ADDR  = 0xYourContract
 *   BLOCKCHAIN_WALLET_ADDRESS = 0xYourWallet
 *   BLOCKCHAIN_PRIVATE_KEY    = 0xYourPrivateKey
 */
class BlockchainService
{
    private string $rpcUrl;
    private string $chainId;
    private string $contractAddress;
    private string $walletAddress;
    private string $privateKey;

    // registerEvidence(string,string,bytes32,string) function selector
    // keccak256("registerEvidence(string,string,bytes32,string)")[0..4]
    private const FUNCTION_SELECTOR = '0x8b3d1b1e';

    public function __construct()
    {
        $this->rpcUrl          = config('blockchain.rpc_url');
        $this->chainId         = config('blockchain.chain_id');
        $this->contractAddress = config('blockchain.contract_address');
        $this->walletAddress   = config('blockchain.wallet_address');
        $this->privateKey      = config('blockchain.private_key');
    }

    // ── Public API ────────────────────────────────────────────────────────────

    /**
     * Register evidence on the blockchain.
     * Returns the transaction hash on success.
     *
     * @throws RuntimeException on failure
     */
    public function registerEvidence(Evidence $evidence): string
    {
        // Use the primary file's SHA-256 hash
        $hexHash  = $evidence->files[0]['sha256_hash'] ?? '';
        $fileHash = $this->hashToBytes32($hexHash);

        // Build and send the transaction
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

    /**
     * Verify a file hash against the on-chain record.
     */
    public function verifyEvidence(string $evidenceNumber, string $hexHash): bool
    {
        $fileHash = $this->hashToBytes32($hexHash);

        $callData = $this->encodeVerifyEvidence($evidenceNumber, $fileHash);

        $result = $this->ethCall($callData);

        // Result is a 32-byte bool — non-zero means true
        return hexdec(ltrim($result, '0x')) === 1;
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

    /**
     * Encode the registerEvidence function call.
     * ABI encoding: selector + (string, string, bytes32, string)
     */
    private function encodeRegisterEvidence(
        string $evidenceNumber,
        string $caseNumber,
        string $fileHashBytes32,
        string $category,
    ): string {
        // We use a helper PHP ABI encoder (see below).
        // For production use web3.php or ethabi libraries.
        $encoded = self::FUNCTION_SELECTOR
            . $this->abiEncodeTuple([
                ['type' => 'string',  'value' => $evidenceNumber],
                ['type' => 'string',  'value' => $caseNumber],
                ['type' => 'bytes32', 'value' => $fileHashBytes32],
                ['type' => 'string',  'value' => $category],
            ]);

        return $encoded;
    }

    private function encodeVerifyEvidence(string $evidenceNumber, string $fileHashBytes32): string
    {
        // keccak256("verifyEvidence(string,bytes32)")[0..4] = 0x... compute via ethers
        $selector = '0xa1c36dab';

        return $selector . $this->abiEncodeTuple([
            ['type' => 'string',  'value' => $evidenceNumber],
            ['type' => 'bytes32', 'value' => $fileHashBytes32],
        ]);
    }

    // ── JSON-RPC helpers ──────────────────────────────────────────────────────

    private function getTransactionCount(): string
    {
        $result = $this->rpcCall('eth_getTransactionCount', [
            $this->walletAddress,
            'latest',
        ]);

        return $result;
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
        $response = Http::withHeaders(['Content-Type' => 'application/json'])
            ->post($this->rpcUrl, [
                'jsonrpc' => '2.0',
                'method'  => $method,
                'params'  => $params,
                'id'      => 1,
            ]);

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

    /**
     * Build and sign a raw EIP-155 transaction.
     * Requires the kornrunner/keccak and kornrunner/ethereum-offline-raw-tx
     * packages, or use web3p/ethereum-tx.
     *
     * composer require web3p/ethereum-tx
     */
    private function buildRawTransaction(
        string $nonce,
        string $gasPrice,
        string $gasLimit,
        string $to,
        string $data,
    ): string {
        // web3p/ethereum-tx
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

    // ── ABI encoding (minimal, covers string + bytes32) ───────────────────────

    /**
     * Minimal ABI tuple encoder for (string, string, bytes32, string).
     * For production with complex types, use web3.php's ABI encoder.
     */
    private function abiEncodeTuple(array $params): string
    {
        $headSize    = count($params) * 32; // each head slot = 32 bytes
        $heads       = '';
        $tails       = '';
        $tailOffset  = $headSize;

        foreach ($params as $param) {
            if ($param['type'] === 'bytes32') {
                // Static — goes directly in head, right-padded
                $heads .= str_pad(ltrim($param['value'], '0x'), 64, '0', STR_PAD_RIGHT);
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
        // SHA-256 is already 32 bytes / 64 hex chars — just ensure 0x prefix
        return '0x' . ltrim($hexHash, '0x');
    }
}
