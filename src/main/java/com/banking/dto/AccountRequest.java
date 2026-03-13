package com.banking.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AccountRequest {
    private Double initialBalance;
    private String securityPin;
    private String accountType;
    private String userEmail;
    private String userFullName;
}