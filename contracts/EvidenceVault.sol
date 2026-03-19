// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract EvidenceVault {

    struct EvidenceRecord {
        string  evidenceNumber;
        string  caseNumber;
        bytes32 fileHash;
        string  category;
        address uploader;
        uint256 timestamp;
    }

    mapping(string => EvidenceRecord) private records;
    mapping(string => bool) private registered;

    event EvidenceRegistered(
        string  indexed evidenceNumber,
        string  caseNumber,
        bytes32 fileHash,
        string  category,
        address uploader,
        uint256 timestamp
    );

    function registerEvidence(
        string  memory evidenceNumber,
        string  memory caseNumber,
        bytes32        fileHash,
        string  memory category
    ) external {
        require(!registered[evidenceNumber], "AlreadyRegistered");

        records[evidenceNumber] = EvidenceRecord({
            evidenceNumber: evidenceNumber,
            caseNumber:     caseNumber,
            fileHash:       fileHash,
            category:       category,
            uploader:       msg.sender,
            timestamp:      block.timestamp
        });

        registered[evidenceNumber] = true;

        emit EvidenceRegistered(
            evidenceNumber,
            caseNumber,
            fileHash,
            category,
            msg.sender,
            block.timestamp
        );
    }

    function verifyEvidence(
        string  memory evidenceNumber,
        bytes32        fileHash
    ) external view returns (bool) {
        if (!registered[evidenceNumber]) return false;
        return records[evidenceNumber].fileHash == fileHash;
    }

    function isRegistered(string memory evidenceNumber) external view returns (bool) {
        return registered[evidenceNumber];
    }

    function getEvidence(string memory evidenceNumber)
        external
        view
        returns (EvidenceRecord memory)
    {
        require(registered[evidenceNumber], "NotFound");
        return records[evidenceNumber];
    }
}
