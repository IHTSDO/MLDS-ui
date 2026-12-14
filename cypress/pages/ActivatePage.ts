class ActivatePage {
  visit(key?: string) {
    cy.visit(key ? `/#/activate?key=${key}` : '/#/activate');
  }

  getSuccessAlert() {
    return cy.get('[data-cy="activate-success-alert"]');
  }

  getErrorAlert() {
    return cy.get('[data-cy="activate-error-alert"]');
  }
}

export default ActivatePage;
