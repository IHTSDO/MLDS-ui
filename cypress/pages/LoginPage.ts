class LoginPage {
  visit() {
    cy.visit('/#/login');
  }

  getUsernameInput() {
    return cy.get('#username');
  }

  getPasswordInput() {
    return cy.get('#password');
  }

  getRememberMeCheckbox() {
    return cy.get('#rememberMe');
  }

  getSubmitButton() {
    return cy.get('[data-cy="login-submit-btn"]');
  }

  getErrorAlert() {
    return cy.get('[data-cy="login-error-alert"]');
  }

  getForgotPasswordLink() {
    return cy.get('[data-cy="login-forgot-password-link"]');
  }

  enterUsername(username: string) {
    this.getUsernameInput().clear().type(username);
    this.getUsernameInput().blur();
  }

  enterPassword(password: string) {
    this.getPasswordInput().clear().type(password, { log: false });
  }

  submit() {
    this.getSubmitButton().click();
  }

  login(username: string, password: string, rememberMe = false) {
    this.enterUsername(username);
    this.enterPassword(password);
    if (rememberMe) {
      this.getRememberMeCheckbox().check();
    }
    this.submit();
  }
}

export default LoginPage;
