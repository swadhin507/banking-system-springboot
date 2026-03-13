package com.banking.controller;

import com.banking.dto.ApiResponse;
import com.banking.dto.TransactionDTO;
import com.banking.exception.ResourceNotFoundException;
import com.banking.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping("/account/{accountNumber}")
    public ResponseEntity<ApiResponse<List<TransactionDTO>>> getAccountTransactions(
            @PathVariable String accountNumber) {
        try {
            List<TransactionDTO> transactions = transactionService
                    .getTransactionsByAccountNumber(accountNumber);
            return ResponseEntity.ok(ApiResponse.success(
                    "Transactions retrieved successfully", transactions));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/account/{accountNumber}/recent")
    public ResponseEntity<ApiResponse<List<TransactionDTO>>> getRecentTransactions(
            @PathVariable String accountNumber,
            @RequestParam(defaultValue = "10") int limit) {
        try {
            List<TransactionDTO> transactions = transactionService
                    .getRecentTransactions(accountNumber, limit);
            return ResponseEntity.ok(ApiResponse.success(
                    "Recent transactions retrieved successfully", transactions));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/account/{accountNumber}/type/{type}")
    public ResponseEntity<ApiResponse<List<TransactionDTO>>> getTransactionsByType(
            @PathVariable String accountNumber,
            @PathVariable String type) {
        try {
            List<TransactionDTO> transactions = transactionService
                    .getTransactionsByType(accountNumber, type.toUpperCase());
            return ResponseEntity.ok(ApiResponse.success(
                    "Transactions filtered by type retrieved successfully", transactions));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/account/{accountNumber}/date-range")
    public ResponseEntity<ApiResponse<List<TransactionDTO>>> getTransactionsByDateRange(
            @PathVariable String accountNumber,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        try {
            List<TransactionDTO> transactions = transactionService
                    .getTransactionsByDateRange(accountNumber, startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(
                    "Transactions within date range retrieved successfully", transactions));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/account/{accountNumber}/summary")
    public ResponseEntity<ApiResponse<TransactionService.TransactionSummary>> getTransactionSummary(
            @PathVariable String accountNumber) {
        try {
            TransactionService.TransactionSummary summary = transactionService
                    .getTransactionSummary(accountNumber);
            return ResponseEntity.ok(ApiResponse.success(
                    "Transaction summary retrieved successfully", summary));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}