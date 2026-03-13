package com.banking.controller;

import com.banking.dto.AccountDTO;
import com.banking.dto.UserDTO;
import com.banking.service.AccountService;
import com.banking.service.UserService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
@RequiredArgsConstructor
public class ViewController {

    private final UserService userService;
    private final AccountService accountService;

    @GetMapping("/")
    public String index() {
        return "index";
    }

    @GetMapping("/login")
    public String loginPage() {
        return "login";
    }

    @GetMapping("/register")
    public String registerPage() {
        return "register";
    }

    @GetMapping("/dashboard")
    public String dashboard(HttpSession session, Model model) {
        UserDTO user = (UserDTO) session.getAttribute("user");
        if (user == null) {
            return "redirect:/login";
        }

        model.addAttribute("user", user);

        try {
            AccountDTO account = accountService.getAccountByUserEmail(user.getEmail());
            model.addAttribute("account", account);
            model.addAttribute("hasAccount", true);
        } catch (Exception e) {
            model.addAttribute("hasAccount", false);
        }

        return "dashboard";
    }

    @GetMapping("/create-account")
    public String createAccountPage(HttpSession session, Model model) {
        UserDTO user = (UserDTO) session.getAttribute("user");
        if (user == null) {
            return "redirect:/login";
        }
        model.addAttribute("user", user);
        return "create-account";
    }

    @GetMapping("/accounts")
    public String accountsPage(HttpSession session, Model model) {
        UserDTO user = (UserDTO) session.getAttribute("user");
        if (user == null) {
            return "redirect:/login";
        }

        try {
            AccountDTO account = accountService.getAccountByUserEmail(user.getEmail());
            model.addAttribute("account", account);
        } catch (Exception e) {
            return "redirect:/create-account";
        }

        return "accounts";
    }

    @GetMapping("/transactions")
    public String transactionsPage(HttpSession session, Model model) {
        UserDTO user = (UserDTO) session.getAttribute("user");
        if (user == null) {
            return "redirect:/login";
        }
        return "transactions";
    }

    @GetMapping("/transfer")
    public String transferPage(HttpSession session, Model model) {
        UserDTO user = (UserDTO) session.getAttribute("user");
        if (user == null) {
            return "redirect:/login";
        }
        return "transfer";
    }
}