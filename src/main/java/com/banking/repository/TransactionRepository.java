package com.banking.repository;

import com.banking.model.Account;
import com.banking.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    // Find all transactions for an account ordered by date
    List<Transaction> findByAccountOrderByTransactionDateDesc(Account account);

    // Find transactions by account number (using JPQL)
    @Query("SELECT t FROM Transaction t WHERE t.account.accountNumber = :accountNumber ORDER BY t.transactionDate DESC")
    List<Transaction> findByAccountNumberOrderByTransactionDateDesc(@Param("accountNumber") String accountNumber);

    // Find transactions by type
    List<Transaction> findByAccountAndTransactionTypeOrderByTransactionDateDesc(
            Account account, String transactionType);

    // Find transactions within date range
    List<Transaction> findByAccountAndTransactionDateBetweenOrderByTransactionDateDesc(
            Account account, LocalDateTime startDate, LocalDateTime endDate);

    // Find transactions by amount range
    List<Transaction> findByAccountAndAmountBetweenOrderByTransactionDateDesc(
            Account account, Double minAmount, Double maxAmount);

    // Get total credit amount for an account
    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.account = :account AND t.transactionType = 'CREDIT'")
    Double getTotalCredits(@Param("account") Account account);

    // Get total debit amount for an account
    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.account = :account AND t.transactionType IN ('DEBIT', 'TRANSFER')")
    Double getTotalDebits(@Param("account") Account account);

    // Count transactions by type
    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.account = :account AND t.transactionType = :type")
    long countByAccountAndTransactionType(@Param("account") Account account, @Param("type") String type);

    // Find latest transactions
    List<Transaction> findTop10ByAccountOrderByTransactionDateDesc(Account account);
}