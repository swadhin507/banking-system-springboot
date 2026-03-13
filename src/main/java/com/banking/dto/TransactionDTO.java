package com.banking.dto;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionDTO {
    private Long id;
    private String transactionType;
    private Double amount;
    private String description;
    private LocalDateTime transactionDate;
    private String accountNumber;
    private String toAccountNumber;
}