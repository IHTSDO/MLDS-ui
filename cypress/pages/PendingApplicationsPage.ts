class PendingApplicationsPage {
  visit() {
    cy.visit('/#/pendingApplications');
    cy.url({ timeout: 10000 }).should('include', '/pendingApplications');
    return this.getTable().should('be.visible');
  }

  getTable() {
    return cy.get('[data-cy="pending-apps-table"]', { timeout: 10000 });
  }

  getRows() {
    return cy.get('[data-cy="pending-app-row"]');
  }

  clickExportCsv() {
    cy.get('[data-cy="pending-apps-csv-btn"]').click();
  }

  showAllApplicationsIfAdmin() {
    cy.get('body').then(($body) => {
      if ($body.find('[data-cy="pending-apps-show-select"]').length > 0) {
        cy.get('[data-cy="pending-apps-show-select"]').select('1');
      }
    });
  }

  sortByNewest() {
    cy.get('[data-cy="pending-apps-sort-id"]').click();
    cy.get('[data-cy="pending-apps-sort-id"]').click();
  }

  openApplicationByEmail(email: string) {
    this.sortByNewest();
    cy.get('[data-cy="pending-app-row"]', { timeout: 15000 })
      .contains(email)
      .closest('[data-cy="pending-app-row"]')
      .find('[data-cy="pending-app-review-btn"]')
      .scrollIntoView()
      .click({ force: true });
    cy.url({ timeout: 10000 }).should('include', '/applicationReview/');
  }
}

export default PendingApplicationsPage;

