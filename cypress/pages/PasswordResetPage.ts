class PasswordResetPage {
  visitRequestReset() {
    cy.visit('/#/requestPasswordReset');
  }

  visitResetPassword(token?: string) {
    cy.visit(token ? `/#/resetPassword?token=${token}` : '/#/resetPassword');
  }

  visitChangePassword() {
    cy.visit('/#/password');
  }

  enterResetEmail(email: string) {
    cy.get('[data-cy="password-reset-email-input"]').clear().type(email).blur();
  }

  requestReset(email: string) {
    cy.get('[data-cy="password-reset-email-input"]').clear().type(email);
    cy.get('[data-cy="password-reset-submit-btn"]').click();
  }

  fillNewPassword(password: string, confirmPassword: string) {
    cy.get('#password').clear().type(password, { log: false });
    cy.get('#confirmPassword').clear().type(confirmPassword, { log: false }).blur();
  }

  submitNewPassword(password: string, confirmPassword: string) {
    this.fillNewPassword(password, confirmPassword);
    cy.get('[data-cy="password-reset-submit-btn"]').click();
  }

  getBackToLoginLink() {
    return cy.get('[data-cy="password-reset-back-login-link"]');
  }

  getAlerts() {
    return cy.get('[data-cy="password-reset-alert"]');
  }

  getErrorAlert() {
    return cy.get('[data-cy="password-reset-error-alert"]');
  }

  getValidationMessages() {
    return cy.get('[data-cy="password-reset-validation-error"]');
  }
}

export default PasswordResetPage;
