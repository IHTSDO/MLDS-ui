import ContactInfoPage from '../../pages/ContactInfoPage';

const contactInfoPage = new ContactInfoPage();

describe('Module 2: Contact Info', () => {
  const uniqueEmail = `cypress.contact.${Date.now()}@example.com`;
  const password = 'TestPassword@123';

  it('shows read-only warning when registration is not yet approved', () => {
    cy.registerAndActivateUser(uniqueEmail, password);

    contactInfoPage.visit();
    contactInfoPage.getNotApprovedAlert().should('be.visible');
    contactInfoPage.getSaveButton().should('not.exist');
  });

  it('allows an approved Affiliate user to update third email and save', function () {
    const username = Cypress.env('AFFILIATE_USERNAME');
    const affPassword = Cypress.env('AFFILIATE_PASSWORD');

    if (!username || !affPassword) {
      this.skip();
    }

    cy.loginAs('AFFILIATE');
    contactInfoPage.visit();

    const updatedThirdEmail = `cypress.third.${Date.now()}@example.com`;
    contactInfoPage.updateThirdEmail(updatedThirdEmail);
    contactInfoPage.clickSave();
    contactInfoPage.getAlert().should('be.visible');
  });
});

