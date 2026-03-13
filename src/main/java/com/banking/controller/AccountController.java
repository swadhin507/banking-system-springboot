package com.banking.controller;

import com.banking.dto.*;
import com.banking.exception.InsufficientBalanceException;
import com.banking.exception.ResourceNotFoundException;
import com.banking.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<AccountDTO>> createAccount(@RequestBody AccountRequest accountRequest) {
        try {
            AccountDTO createdAccount = accountService.createAccount(
                    accountRequest.getUserEmail(),
                    accountRequest.getUserFullName(),
                    accountRequest.getInitialBalance(),
                    accountRequest.getSecurityPin()
            );
            return ResponseEntity.ok(ApiResponse.success("Account created successfully", createdAccount));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{accountNumber}")
    public ResponseEntity<ApiResponse<AccountDTO>> getAccount(@PathVariable String accountNumber) {
        try {
            AccountDTO account = accountService.getAccountByNumber(accountNumber);
            return ResponseEntity.ok(ApiResponse.success("Account found", account));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/user/{email}")
    public ResponseEntity<ApiResponse<AccountDTO>> getAccountByUser(@PathVariable String email) {
        try {
            AccountDTO account = accountService.getAccountByUserEmail(email);
            return ResponseEntity.ok(ApiResponse.success("Account found", account));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/{accountNumber}/balance")
    public ResponseEntity<ApiResponse<Double>> getBalance(@PathVariable String accountNumber,
                                                          @RequestBody BalanceCheckRequest balanceRequest) {
        try {
            Double balance = accountService.getBalance(accountNumber, balanceRequest.getSecurityPin());
            return ResponseEntity.ok(ApiResponse.success("Balance retrieved", balance));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/{accountNumber}/credit")
    public ResponseEntity<ApiResponse<TransactionDTO>> creditMoney(@PathVariable String accountNumber,
                                                                   @RequestBody TransactionRequest transactionRequest) {
        try {
            TransactionDTO transaction = accountService.creditMoney(
                    accountNumber,
                    transactionRequest.getAmount(),
                    transactionRequest.getSecurityPin(),
                    transactionRequest.getDescription()
            );
            return ResponseEntity.ok(ApiResponse.success("Money credited successfully", transaction));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/{accountNumber}/debit")
    public ResponseEntity<ApiResponse<TransactionDTO>> debitMoney(@PathVariable String accountNumber,
                                                                  @RequestBody TransactionRequest transactionRequest) {
        try {
            TransactionDTO transaction = accountService.debitMoney(
                    accountNumber,
                    transactionRequest.getAmount(),
                    transactionRequest.getSecurityPin(),
                    transactionRequest.getDescription()
            );
            return ResponseEntity.ok(ApiResponse.success("Money debited successfully", transaction));
        } catch (InsufficientBalanceException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/transfer")
    public ResponseEntity<ApiResponse<TransactionDTO>> transferMoney(@RequestBody TransferRequest transferRequest) {
        try {
            TransactionDTO transaction = accountService.transferMoney(transferRequest);
            return ResponseEntity.ok(ApiResponse.success("Transfer successful", transaction));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{accountNumber}/transactions")
    public ResponseEntity<ApiResponse<List<TransactionDTO>>> getTransactionHistory(@PathVariable String accountNumber) {
        try {
            List<TransactionDTO> transactions = accountService.getTransactionHistory(accountNumber);
            return ResponseEntity.ok(ApiResponse.success("Transaction history retrieved", transactions));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}