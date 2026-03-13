package com.banking.service;

import com.banking.dto.AccountDTO;
import com.banking.dto.TransactionDTO;
import com.banking.dto.TransferRequest;
import com.banking.dto.UserDTO;
import com.banking.exception.InsufficientBalanceException;
import com.banking.exception.ResourceNotFoundException;
import com.banking.model.Account;
import com.banking.model.Transaction;
import com.banking.model.User;
import com.banking.repository.AccountRepository;
import com.banking.repository.TransactionRepository;
import com.banking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;

    @Override
    @Transactional
    public AccountDTO createAccount(String email, String fullName, Double initialBalance, String securityPin)
            throws ResourceNotFoundException {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        if (accountRepository.findByUserEmail(email).isPresent()) {
            throw new RuntimeException("Account already exists for this user");
        }

        Account account = new Account();
        account.setUser(user);
        account.setBalance(initialBalance != null ? initialBalance : 0.0);
        account.setSecurityPin(securityPin);
        account.setCreatedAt(LocalDateTime.now());

        // Generate account number if not set
        if (account.getAccountNumber() == null) {
            account.setAccountNumber(generateAccountNumber());
        }

        Account savedAccount = accountRepository.save(account);

        // Create initial transaction if balance > 0
        if (initialBalance != null && initialBalance > 0) {
            Transaction transaction = new Transaction();
            transaction.setAccount(savedAccount);
            transaction.setTransactionType("CREDIT");
            transaction.setAmount(initialBalance);
            transaction.setDescription("Initial deposit");
            transaction.setTransactionDate(LocalDateTime.now());
            transactionRepository.save(transaction);
        }

        return convertToDTO(savedAccount);
    }

    @Override
    public AccountDTO getAccountByNumber(String accountNumber) throws ResourceNotFoundException {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with number: " + accountNumber));
        return convertToDTO(account);
    }

    @Override
    public AccountDTO getAccountByUserEmail(String email) throws ResourceNotFoundException {
        Account account = accountRepository.findByUserEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found for user: " + email));
        return convertToDTO(account);
    }

    @Override
    public Double getBalance(String accountNumber, String securityPin)
            throws ResourceNotFoundException, RuntimeException {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with number: " + accountNumber));

        if (!account.getSecurityPin().equals(securityPin)) {
            throw new RuntimeException("Invalid security pin");
        }

        return account.getBalance();
    }

    @Override
    @Transactional
    public TransactionDTO creditMoney(String accountNumber, Double amount, String securityPin, String description)
            throws ResourceNotFoundException, RuntimeException {

        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with number: " + accountNumber));

        if (!account.getSecurityPin().equals(securityPin)) {
            throw new RuntimeException("Invalid security pin");
        }

        if (amount <= 0) {
            throw new RuntimeException("Amount must be greater than zero");
        }

        account.setBalance(account.getBalance() + amount);
        accountRepository.save(account);

        Transaction transaction = new Transaction();
        transaction.setAccount(account);
        transaction.setTransactionType("CREDIT");
        transaction.setAmount(amount);
        transaction.setDescription(description != null ? description : "Credit transaction");
        transaction.setTransactionDate(LocalDateTime.now());

        Transaction savedTransaction = transactionRepository.save(transaction);

        return convertTransactionToDTO(savedTransaction);
    }

    @Override
    @Transactional
    public TransactionDTO debitMoney(String accountNumber, Double amount, String securityPin, String description)
            throws ResourceNotFoundException, InsufficientBalanceException, RuntimeException {

        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with number: " + accountNumber));

        if (!account.getSecurityPin().equals(securityPin)) {
            throw new RuntimeException("Invalid security pin");
        }

        if (amount <= 0) {
            throw new RuntimeException("Amount must be greater than zero");
        }

        if (account.getBalance() < amount) {
            throw new InsufficientBalanceException("Insufficient balance. Current balance: " + account.getBalance());
        }

        account.setBalance(account.getBalance() - amount);
        accountRepository.save(account);

        Transaction transaction = new Transaction();
        transaction.setAccount(account);
        transaction.setTransactionType("DEBIT");
        transaction.setAmount(amount);
        transaction.setDescription(description != null ? description : "Debit transaction");
        transaction.setTransactionDate(LocalDateTime.now());

        Transaction savedTransaction = transactionRepository.save(transaction);

        return convertTransactionToDTO(savedTransaction);
    }

    @Override
    @Transactional
    public TransactionDTO transferMoney(TransferRequest request)
            throws ResourceNotFoundException, InsufficientBalanceException, RuntimeException {

        // Validate from account
        Account fromAccount = accountRepository.findByAccountNumber(request.getFromAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Source account not found with number: " + request.getFromAccountNumber()));

        if (!fromAccount.getSecurityPin().equals(request.getSecurityPin())) {
            throw new RuntimeException("Invalid security pin");
        }

        // Validate to account
        Account toAccount = accountRepository.findByAccountNumber(request.getToAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Destination account not found with number: " + request.getToAccountNumber()));

        if (fromAccount.getBalance() < request.getAmount()) {
            throw new InsufficientBalanceException("Insufficient balance. Current balance: " + fromAccount.getBalance());
        }

        if (request.getAmount() <= 0) {
            throw new RuntimeException("Amount must be greater than zero");
        }

        // Perform transfer
        fromAccount.setBalance(fromAccount.getBalance() - request.getAmount());
        toAccount.setBalance(toAccount.getBalance() + request.getAmount());

        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        // Create transaction record for sender
        Transaction transaction = new Transaction();
        transaction.setAccount(fromAccount);
        transaction.setTransactionType("TRANSFER");
        transaction.setAmount(request.getAmount());
        transaction.setDescription(request.getDescription() != null ?
                request.getDescription() : "Transfer to " + request.getToAccountNumber());
        transaction.setToAccountNumber(request.getToAccountNumber());
        transaction.setTransactionDate(LocalDateTime.now());

        Transaction savedTransaction = transactionRepository.save(transaction);

        // Create transaction record for receiver (optional)
        Transaction receiverTransaction = new Transaction();
        receiverTransaction.setAccount(toAccount);
        receiverTransaction.setTransactionType("CREDIT");
        receiverTransaction.setAmount(request.getAmount());
        receiverTransaction.setDescription("Received from " + request.getFromAccountNumber());
        receiverTransaction.setToAccountNumber(request.getFromAccountNumber());
        receiverTransaction.setTransactionDate(LocalDateTime.now());
        transactionRepository.save(receiverTransaction);

        return convertTransactionToDTO(savedTransaction);
    }

    @Override
    public List<TransactionDTO> getTransactionHistory(String accountNumber) {
        List<Transaction> transactions = transactionRepository
                .findByAccountNumberOrderByTransactionDateDesc(accountNumber);

        return transactions.stream()
                .map(this::convertTransactionToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public boolean accountExists(String accountNumber) {
        return accountRepository.existsByAccountNumber(accountNumber);
    }

    /**
     * Convert Account entity to AccountDTO
     */
    private AccountDTO convertToDTO(Account account) {
        if (account == null) {
            return null;
        }

        AccountDTO accountDTO = new AccountDTO();
        accountDTO.setId(account.getId());
        accountDTO.setAccountNumber(account.getAccountNumber());
        accountDTO.setBalance(account.getBalance());
        accountDTO.setCreatedAt(account.getCreatedAt());

        // Convert User to UserDTO
        if (account.getUser() != null) {
            accountDTO.setUser(convertUserToDTO(account.getUser()));
        }

        return accountDTO;
    }

    /**
     * Convert User entity to UserDTO
     */
    private UserDTO convertUserToDTO(User user) {
        if (user == null) {
            return null;
        }

        UserDTO userDTO = new UserDTO();
        userDTO.setId(user.getId());
        userDTO.setFullName(user.getFullName());
        userDTO.setEmail(user.getEmail());
        userDTO.setCreatedAt(user.getCreatedAt());

        return userDTO;
    }

    /**
     * Convert Transaction entity to TransactionDTO
     */
    private TransactionDTO convertTransactionToDTO(Transaction transaction) {
        if (transaction == null) {
            return null;
        }

        TransactionDTO transactionDTO = new TransactionDTO();
        transactionDTO.setId(transaction.getId());
        transactionDTO.setTransactionType(transaction.getTransactionType());
        transactionDTO.setAmount(transaction.getAmount());
        transactionDTO.setDescription(transaction.getDescription());
        transactionDTO.setTransactionDate(transaction.getTransactionDate());

        if (transaction.getAccount() != null) {
            transactionDTO.setAccountNumber(transaction.getAccount().getAccountNumber());
        }

        transactionDTO.setToAccountNumber(transaction.getToAccountNumber());

        return transactionDTO;
    }

    /**
     * Generate unique account number
     */
    private String generateAccountNumber() {
        return "ACC" + System.currentTimeMillis() + (int)(Math.random() * 1000);
    }
}