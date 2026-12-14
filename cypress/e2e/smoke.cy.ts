describe('MLDS-ui Smoke Check', () => {
  it('loads the landing page', () => {
    cy.visit('/#/landing');
    cy.url().should('include', '/landing');
  });
});

