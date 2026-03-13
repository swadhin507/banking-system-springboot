package com.banking.service;

import com.banking.dto.AccountDTO;
import com.banking.dto.TransactionDTO;
import com.banking.dto.TransferRequest;
import com.banking.exception.InsufficientBalanceException;
import com.banking.exception.ResourceNotFoundException;
import java.util.List;

public interface AccountService {
    AccountDTO createAccount(String email, String fullName, Double initialBalance, String securityPin)
            throws ResourceNotFoundException;

    AccountDTO getAccountByNumber(String accountNumber) throws ResourceNotFoundException;

    AccountDTO getAccountByUserEmail(String email) throws ResourceNotFoundException;

    Double getBalance(String accountNumber, String securityPin)
            throws ResourceNotFoundException, RuntimeException;

    TransactionDTO creditMoney(String accountNumber, Double amount, String securityPin, String description)
            throws ResourceNotFoundException, RuntimeException;

    TransactionDTO debitMoney(String accountNumber, Double amount, String securityPin, String description)
            throws ResourceNotFoundException, InsufficientBalanceException, RuntimeException;

    TransactionDTO transferMoney(TransferRequest transferRequest)
            throws ResourceNotFoundException, InsufficientBalanceException, RuntimeException;

    List<TransactionDTO> getTransactionHistory(String accountNumber);

    boolean accountExists(String accountNumber);
}