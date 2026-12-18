class ExtensionApplicationPage {
  visitViewReleases() {
    cy.visit('/#/viewReleases');
  }

  getApplyExtensionButtons() {
    return cy.get('[data-cy="view-releases-apply-extension-btn"]');
  }

  hasApplyExtensionButton() {
    return cy.get('body').then(($body) => {
      return $body.find('[data-cy="view-releases-apply-extension-btn"]').length > 0;
    });
  }

  clickFirstApplyExtension() {
    this.getApplyExtensionButtons().first().click();
  }

  getStartExtensionModal() {
    return cy.get('[data-cy="start-extension-modal"]');
  }

  confirmModalAction() {
    cy.get('[data-cy="modal-submit-btn"]').click();
  }

  getReasonInput() {
    return cy.get('[data-cy="extension-reason-input"]', { timeout: 10000 });
  }

  enterReason(reason: string) {
    this.getReasonInput().clear().type(reason).blur();
  }

  getReasonError() {
    return cy.get('[data-cy="extension-reason-error"]');
  }

  acceptTerms() {
    cy.get('[data-cy="extension-tc-checkbox"]').check();
  }

  getTermsError() {
    return cy.get('[data-cy="extension-tc-error"]');
  }

  clickApply() {
    cy.get('[data-cy="extension-apply-btn"]').click();
  }

  clickCancelApplication() {
    cy.get('[data-cy="extension-cancel-btn"]').click();
  }
}

export default ExtensionApplicationPage;
