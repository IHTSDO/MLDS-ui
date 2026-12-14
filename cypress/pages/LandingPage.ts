class LandingPage {
  visit(memberKey?: string) {
    cy.visit(memberKey ? `/#/landing/${memberKey}` : '/#/landing');
  }

  getTitle() {
    return cy.get('[data-cy="landing-title"]');
  }

  getRegisterLink() {
    return cy.get('[data-cy="landing-register-link"]');
  }

  getLoginLink() {
    return cy.get('[data-cy="landing-login-link"]');
  }

  clickRegister() {
    this.getRegisterLink().click();
  }

  clickLogin() {
    this.getLoginLink().click();
  }
}

export default LandingPage;
