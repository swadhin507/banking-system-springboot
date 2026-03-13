package com.banking.service;

import com.banking.dto.UserDTO;
import com.banking.dto.LoginRequest;
import com.banking.exception.ResourceNotFoundException;

public interface UserService {
    UserDTO registerUser(String fullName, String email, String password);
    UserDTO loginUser(LoginRequest loginRequest) throws ResourceNotFoundException;
    UserDTO getUserByEmail(String email) throws ResourceNotFoundException;
    boolean userExists(String email);
}