package com.banking.service;

import com.banking.dto.TransactionDTO;
import com.banking.exception.ResourceNotFoundException;
import com.banking.model.Transaction;
import com.banking.model.Account;
import com.banking.repository.TransactionRepository;
import com.banking.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;

    /**
     * Get all transactions for a specific account
     */
    public List<TransactionDTO> getTransactionsByAccountNumber(String accountNumber)
            throws ResourceNotFoundException {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        List<Transaction> transactions = transactionRepository
                .findByAccountOrderByTransactionDateDesc(account);

        return transactions.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get recent transactions for an account (last 10)
     */
    public List<TransactionDTO> getRecentTransactions(String accountNumber, int limit)
            throws ResourceNotFoundException {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        List<Transaction> transactions = transactionRepository
                .findByAccountOrderByTransactionDateDesc(account)
                .stream()
                .limit(limit)
                .collect(Collectors.toList());

        return transactions.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get transactions by type (CREDIT, DEBIT, TRANSFER)
     */
    public List<TransactionDTO> getTransactionsByType(String accountNumber, String type)
            throws ResourceNotFoundException {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        List<Transaction> transactions = transactionRepository
                .findByAccountOrderByTransactionDateDesc(account)
                .stream()
                .filter(t -> t.getTransactionType().equals(type))
                .collect(Collectors.toList());

        return transactions.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get transactions within a date range
     */
    public List<TransactionDTO> getTransactionsByDateRange(String accountNumber,
                                                           java.time.LocalDateTime startDate,
                                                           java.time.LocalDateTime endDate)
            throws ResourceNotFoundException {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        List<Transaction> transactions = transactionRepository
                .findByAccountOrderByTransactionDateDesc(account)
                .stream()
                .filter(t -> !t.getTransactionDate().isBefore(startDate) &&
                        !t.getTransactionDate().isAfter(endDate))
                .collect(Collectors.toList());

        return transactions.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get transaction summary (total credits, debits, etc.)
     */
    public TransactionSummary getTransactionSummary(String accountNumber)
            throws ResourceNotFoundException {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        List<Transaction> transactions = transactionRepository
                .findByAccountOrderByTransactionDateDesc(account);

        double totalCredits = transactions.stream()
                .filter(t -> t.getTransactionType().equals("CREDIT"))
                .mapToDouble(Transaction::getAmount)
                .sum();

        double totalDebits = transactions.stream()
                .filter(t -> t.getTransactionType().equals("DEBIT") ||
                        t.getTransactionType().equals("TRANSFER"))
                .mapToDouble(Transaction::getAmount)
                .sum();

        long creditCount = transactions.stream()
                .filter(t -> t.getTransactionType().equals("CREDIT"))
                .count();

        long debitCount = transactions.stream()
                .filter(t -> t.getTransactionType().equals("DEBIT") ||
                        t.getTransactionType().equals("TRANSFER"))
                .count();

        return TransactionSummary.builder()
                .totalTransactions(transactions.size())
                .totalCredits(totalCredits)
                .totalDebits(totalDebits)
                .creditCount(creditCount)
                .debitCount(debitCount)
                .netBalance(totalCredits - totalDebits)
                .build();
    }

    /**
     * Create a new transaction record
     */
    @Transactional
    public TransactionDTO createTransaction(TransactionDTO transactionDTO)
            throws ResourceNotFoundException {
        Account account = accountRepository.findByAccountNumber(transactionDTO.getAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        Transaction transaction = new Transaction();
        transaction.setAccount(account);
        transaction.setTransactionType(transactionDTO.getTransactionType());
        transaction.setAmount(transactionDTO.getAmount());
        transaction.setDescription(transactionDTO.getDescription());
        transaction.setToAccountNumber(transactionDTO.getToAccountNumber());

        Transaction savedTransaction = transactionRepository.save(transaction);
        return convertToDTO(savedTransaction);
    }

    /**
     * Convert Transaction entity to DTO
     */
    private TransactionDTO convertToDTO(Transaction transaction) {
        return TransactionDTO.builder()
                .id(transaction.getId())
                .transactionType(transaction.getTransactionType())
                .amount(transaction.getAmount())
                .description(transaction.getDescription())
                .transactionDate(transaction.getTransactionDate())
                .accountNumber(transaction.getAccount().getAccountNumber())
                .toAccountNumber(transaction.getToAccountNumber())
                .build();
    }

    /**
     * Inner class for transaction summary
     */
    @lombok.Data
    @lombok.Builder
    public static class TransactionSummary {
        private long totalTransactions;
        private double totalCredits;
        private double totalDebits;
        private long creditCount;
        private long debitCount;
        private double netBalance;
    }
}