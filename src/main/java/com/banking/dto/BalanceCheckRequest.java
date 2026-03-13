package com.banking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Request DTO for checking account balance
 * Contains only the security PIN for verification
 */
public class BalanceCheckRequest {

    @NotBlank(message = "Security PIN is required")
    @Size(min = 4, max = 4, message = "Security PIN must be exactly 4 digits")
    @Pattern(regexp = "^[0-9]{4}$", message = "Security PIN must contain only digits")
    private String securityPin;

    /**
     * Default constructor
     */
    public BalanceCheckRequest() {
    }

    /**
     * Constructor with security pin
     * @param securityPin the 4-digit security PIN
     */
    public BalanceCheckRequest(String securityPin) {
        this.securityPin = securityPin;
    }

    /**
     * Gets the security PIN
     * @return the security PIN
     */
    public String getSecurityPin() {
        return securityPin;
    }

    /**
     * Sets the security PIN
     * @param securityPin the 4-digit security PIN to set
     */
    public void setSecurityPin(String securityPin) {
        this.securityPin = securityPin;
    }

    /**
     * Returns a string representation of the request
     * (PIN is masked for security)
     * @return masked string representation
     */
    @Override
    public String toString() {
        return "BalanceCheckRequest{" +
                "securityPin='" + "****" + '\'' +
                '}';
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;

        BalanceCheckRequest that = (BalanceCheckRequest) o;

        return securityPin != null ? securityPin.equals(that.securityPin) : that.securityPin == null;
    }

    @Override
    public int hashCode() {
        return securityPin != null ? securityPin.hashCode() : 0;
    }
}