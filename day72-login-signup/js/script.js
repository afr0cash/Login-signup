// Login/Signup Form Handler

class AuthForm {
  constructor() {
    this.currentForm = "login";
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupPasswordToggles();
    this.setupPasswordStrength();
  }

  setupEventListeners() {
    // Switch between login and signup
    document.querySelectorAll(".switch-form").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const formType = e.target.getAttribute("data-form");
        this.switchForm(formType);
      });
    });

    // Form submissions
    document
      .getElementById("loginForm")
      .addEventListener("submit", (e) => this.handleLogin(e));
    document
      .getElementById("signupForm")
      .addEventListener("submit", (e) => this.handleSignup(e));

    // Close success message
    document
      .getElementById("close-success")
      .addEventListener("click", () => this.closeSuccessMessage());

    // Real-time validation
    this.setupRealTimeValidation();
  }

  setupPasswordToggles() {
    const toggles = [
      "toggle-login-password",
      "toggle-signup-password",
      "toggle-signup-confirm-password",
    ];

    toggles.forEach((toggleId) => {
      const toggle = document.getElementById(toggleId);
      if (toggle) {
        toggle.addEventListener("click", () => {
          const inputId = toggleId.replace("toggle-", "");
          const input = document.getElementById(inputId);
          if (input) {
            input.type = input.type === "password" ? "text" : "password";
          }
        });
      }
    });
  }

  setupPasswordStrength() {
    const passwordInput = document.getElementById("signup-password");
    if (passwordInput) {
      passwordInput.addEventListener("input", (e) => {
        this.updatePasswordStrength(e.target.value);
      });
    }
  }

  updatePasswordStrength(password) {
    const strengthFill = document.getElementById("strength-fill");
    const strengthText = document.getElementById("strength-text");

    if (!password) {
      strengthFill.style.width = "0%";
      strengthFill.className = "strength-fill";
      strengthText.textContent = "Password strength";
      return;
    }

    let strength = 0;
    let feedback = "";

    // Length check
    if (password.length >= 8) strength++;
    else feedback = "At least 8 characters";

    // Lowercase check
    if (/[a-z]/.test(password)) strength++;
    else if (!feedback) feedback = "Add lowercase letters";

    // Uppercase check
    if (/[A-Z]/.test(password)) strength++;
    else if (!feedback) feedback = "Add uppercase letters";

    // Number check
    if (/\d/.test(password)) strength++;
    else if (!feedback) feedback = "Add numbers";

    // Special character check
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    else if (!feedback) feedback = "Add special characters";

    // Update UI
    if (strength <= 2) {
      strengthFill.className = "strength-fill weak";
      strengthText.textContent = feedback || "Weak password";
      strengthText.style.color = "var(--error-color)";
    } else if (strength <= 4) {
      strengthFill.className = "strength-fill medium";
      strengthText.textContent = "Medium password";
      strengthText.style.color = "var(--warning-color)";
    } else {
      strengthFill.className = "strength-fill strong";
      strengthText.textContent = "Strong password";
      strengthText.style.color = "var(--success-color)";
    }
  }

  setupRealTimeValidation() {
    // Email validation
    const emailInputs = ["login-email", "signup-email"];
    emailInputs.forEach((id) => {
      const input = document.getElementById(id);
      if (input) {
        input.addEventListener("blur", () => this.validateEmail(input));
        input.addEventListener("input", () => {
          if (input.classList.contains("error")) {
            this.validateEmail(input);
          }
        });
      }
    });

    // Password confirmation validation
    const confirmPasswordInput = document.getElementById(
      "signup-confirm-password"
    );
    const passwordInput = document.getElementById("signup-password");
    if (confirmPasswordInput && passwordInput) {
      confirmPasswordInput.addEventListener("blur", () =>
        this.validatePasswordMatch()
      );
      passwordInput.addEventListener("input", () => {
        if (confirmPasswordInput.value) {
          this.validatePasswordMatch();
        }
      });
    }
  }

  switchForm(formType) {
    const loginForm = document.getElementById("login-form");
    const signupForm = document.getElementById("signup-form");

    if (formType === "signup") {
      loginForm.classList.remove("active");
      setTimeout(() => {
        signupForm.classList.add("active");
        this.currentForm = "signup";
      }, 200);
    } else {
      signupForm.classList.remove("active");
      setTimeout(() => {
        loginForm.classList.add("active");
        this.currentForm = "login";
      }, 200);
    }

    // Clear forms
    this.clearErrors();
  }

  validateEmail(input) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(input.value);
    const errorId = `${input.id}-error`;
    const errorElement = document.getElementById(errorId);

    if (!isValid && input.value) {
      this.showError(input, errorElement, "Please enter a valid email address");
      return false;
    } else {
      this.hideError(input, errorElement);
      return true;
    }
  }

  validatePasswordMatch() {
    const password = document.getElementById("signup-password").value;
    const confirmPassword = document.getElementById(
      "signup-confirm-password"
    ).value;
    const errorElement = document.getElementById(
      "signup-confirm-password-error"
    );
    const confirmInput = document.getElementById("signup-confirm-password");

    if (confirmPassword && password !== confirmPassword) {
      this.showError(
        confirmInput,
        errorElement,
        "Passwords do not match"
      );
      return false;
    } else {
      this.hideError(confirmInput, errorElement);
      return true;
    }
  }

  showError(input, errorElement, message) {
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.classList.add("show");
    }
    input.classList.add("error");
    input.closest(".input-wrapper")?.classList.add("error");
  }

  hideError(input, errorElement) {
    if (errorElement) {
      errorElement.classList.remove("show");
    }
    input.classList.remove("error");
    input.closest(".input-wrapper")?.classList.remove("error");
  }

  clearErrors() {
    document.querySelectorAll(".error-message").forEach((el) => {
      el.classList.remove("show");
    });
    document.querySelectorAll(".input-wrapper").forEach((el) => {
      el.classList.remove("error", "success");
    });
    document.querySelectorAll("input").forEach((el) => {
      el.classList.remove("error");
    });
  }

  async handleLogin(e) {
    e.preventDefault();
    const form = e.target;
    const submitButton = form.querySelector("button[type='submit']");
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    // Validate
    const isEmailValid = this.validateEmail(
      document.getElementById("login-email")
    );

    if (!isEmailValid || !password) {
      if (!password) {
        const errorElement = document.getElementById("login-password-error");
        this.showError(
          document.getElementById("login-password"),
          errorElement,
          "Password is required"
        );
      }
      return;
    }

    // Simulate API call
    submitButton.disabled = true;
    submitButton.classList.add("loading");

    try {
      await this.simulateApiCall(1500);
      // In a real app, you would make an API call here
      console.log("Login attempt:", { email, password });
      alert("Login successful! (This is a demo)");
    } catch (error) {
      const errorElement = document.getElementById("login-password-error");
      this.showError(
        document.getElementById("login-password"),
        errorElement,
        "Invalid email or password"
      );
    } finally {
      submitButton.disabled = false;
      submitButton.classList.remove("loading");
    }
  }

  async handleSignup(e) {
    e.preventDefault();
    const form = e.target;
    const submitButton = form.querySelector("button[type='submit']");
    const name = document.getElementById("signup-name").value.trim();
    const email = document.getElementById("signup-email").value;
    const password = document.getElementById("signup-password").value;
    const confirmPassword = document.getElementById(
      "signup-confirm-password"
    ).value;
    const terms = form.querySelector('input[name="terms"]').checked;

    // Validate all fields
    let isValid = true;

    // Name validation
    if (!name || name.length < 2) {
      const errorElement = document.getElementById("signup-name-error");
      this.showError(
        document.getElementById("signup-name"),
        errorElement,
        "Name must be at least 2 characters"
      );
      isValid = false;
    } else {
      const errorElement = document.getElementById("signup-name-error");
      this.hideError(document.getElementById("signup-name"), errorElement);
    }

    // Email validation
    if (!this.validateEmail(document.getElementById("signup-email"))) {
      isValid = false;
    }

    // Password validation
    if (password.length < 8) {
      const errorElement = document.getElementById("signup-password-error");
      this.showError(
        document.getElementById("signup-password"),
        errorElement,
        "Password must be at least 8 characters"
      );
      isValid = false;
    } else {
      const errorElement = document.getElementById("signup-password-error");
      this.hideError(
        document.getElementById("signup-password"),
        errorElement
      );
    }

    // Password match validation
    if (!this.validatePasswordMatch()) {
      isValid = false;
    }

    // Terms validation
    if (!terms) {
      const errorElement = document.getElementById("signup-terms-error");
      errorElement.textContent = "You must agree to the terms";
      errorElement.classList.add("show");
      isValid = false;
    } else {
      const errorElement = document.getElementById("signup-terms-error");
      errorElement.classList.remove("show");
    }

    if (!isValid) {
      return;
    }

    // Simulate API call
    submitButton.disabled = true;
    submitButton.classList.add("loading");

    try {
      await this.simulateApiCall(2000);
      // In a real app, you would make an API call here
      console.log("Signup attempt:", { name, email, password });
      this.showSuccessMessage(
        "Account Created!",
        "Your account has been created successfully. You can now sign in."
      );
      form.reset();
      this.clearErrors();
      // Switch to login after 2 seconds
      setTimeout(() => {
        this.closeSuccessMessage();
        this.switchForm("login");
      }, 2000);
    } catch (error) {
      const errorElement = document.getElementById("signup-email-error");
      this.showError(
        document.getElementById("signup-email"),
        errorElement,
        "Email already exists"
      );
    } finally {
      submitButton.disabled = false;
      submitButton.classList.remove("loading");
    }
  }

  simulateApiCall(delay) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate 10% failure rate
        if (Math.random() < 0.1) {
          reject(new Error("API Error"));
        } else {
          resolve();
        }
      }, delay);
    });
  }

  showSuccessMessage(title, text) {
    document.getElementById("success-title").textContent = title;
    document.getElementById("success-text").textContent = text;
    document.getElementById("success-message").classList.add("show");
  }

  closeSuccessMessage() {
    document.getElementById("success-message").classList.remove("show");
  }
}

// Initialize the auth form
const authForm = new AuthForm();

