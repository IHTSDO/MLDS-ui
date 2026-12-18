class ContactInfoPage {
  visit() {
    cy.visit('/#/contactInfo');
  }

  getNotApprovedAlert() {
    return cy.get('[data-cy="contact-info-not-approved-alert"]', { timeout: 10000 });
  }

  getAlert() {
    return cy.get('[data-cy="contact-info-alert"]', { timeout: 10000 });
  }

  getThirdEmailInput() {
    return cy.get('[data-cy="contact-info-third-email-input"]', { timeout: 10000 });
  }

  updateThirdEmail(email: string) {
    this.getThirdEmailInput().clear().type(email);
  }

  getSaveButton() {
    return cy.get('[data-cy="contact-info-save-btn"]');
  }

  clickSave() {
    this.getSaveButton().click();
  }

  clickCancel() {
    cy.get('[data-cy="contact-info-cancel-btn"]').click();
  }

  getFormError() {
    return cy.get('[data-cy="contact-info-form-error"]');
  }
}

export default ContactInfoPage;

