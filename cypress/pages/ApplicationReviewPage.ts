class ApplicationReviewPage {
  getTitle() {
    return cy.get('[data-cy="review-app-title"]', { timeout: 10000 });
  }

  saveNotes(notes: string) {
    cy.get('[data-cy="review-notes-textarea"]').clear().type(notes);
    cy.get('[data-cy="review-save-notes-btn"]').click();
  }

  getAlert() {
    return cy.get('[data-cy="review-alert"]', { timeout: 10000 });
  }

  approveApplication() {
    cy.intercept('POST', '**/api/applications/*/approve').as('approveApp');
    cy.get('[data-cy="review-approve-btn"]').click();
    cy.get('[data-cy="approve-app-modal"]').should('be.visible');
    cy.get('[data-cy="modal-submit-btn"]').click();
    cy.wait('@approveApp').its('response.statusCode').should('be.oneOf', [200, 204]);
    cy.get('[data-cy="approve-app-confirmation-modal"]').should('be.visible');
    cy.get('[data-cy="modal-submit-btn"]').last().click();
  }

  requestChanges() {
    cy.intercept('POST', '**/api/applications/*/approve').as('changeReqApp');
    cy.get('[data-cy="review-change-requested-btn"]').click();
    cy.get('[data-cy="change-requested-modal"]').should('be.visible');
    cy.get('[data-cy="modal-submit-btn"]').click();
    cy.wait('@changeReqApp').its('response.statusCode').should('be.oneOf', [200, 204]);
  }

  rejectApplication() {
    cy.intercept('POST', '**/api/applications/*/approve').as('rejectApp');
    cy.get('[data-cy="review-reject-btn"]').click();
    cy.get('[data-cy="reject-app-modal"]').should('be.visible');
    cy.get('[data-cy="modal-submit-btn"]').click();
    cy.wait('@rejectApp').its('response.statusCode').should('be.oneOf', [200, 204]);
  }

  goBackToPending() {
    cy.get('[data-cy="review-back-btn"]').click();
    cy.url().should('include', '/pendingApplications');
  }
}

export default ApplicationReviewPage;

