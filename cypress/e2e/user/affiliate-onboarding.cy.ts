import AffiliateRegistrationPage from '../../pages/AffiliateRegistrationPage';
import affiliateData from '../../fixtures/affiliateRegistration.json';

const affiliatePage = new AffiliateRegistrationPage();

describe('Module 2: Affiliate Onboarding (Register -> Activate -> Affiliate Registration)', () => {
  const uniqueEmail = `cypress.onboard.${Date.now()}@example.com`;
  const alternateEmail = `cypress.onboard.alt.${Date.now()}@example.com`;
  const password = 'TestPassword@123';

  beforeEach(() => {
    cy.session(['onboard-affiliate', uniqueEmail], () => {
      cy.registerAndActivateUser(uniqueEmail, password);
    });
    cy.visit('/#/affiliateRegistration');
    affiliatePage.waitForFormLoaded();
  });

  it('shows validation errors when submitting an empty affiliate registration form', () => {
    affiliatePage.clickSubmit();
    affiliatePage.getFormError().should('be.visible');
  });

  it('updates form sections dynamically based on selected Usage Type', () => {
    affiliatePage.selectUsageType('INDIVIDUAL');
    affiliatePage.getOrganizationNameInput().should('not.exist');

    affiliatePage.selectUsageType('OTHER');
    affiliatePage.getOtherTextInput().should('be.visible');
    affiliatePage.getSubTypeSelect().should('not.exist');

    affiliatePage.selectUsageType('COMMERCIAL');
    affiliatePage.getOrganizationNameInput().should('be.visible');
    affiliatePage.getSubTypeSelect().should('be.visible');
  });

  it('completes Commercial Affiliate Onboarding and redirects to User Dashboard', () => {
    cy.intercept('POST', '**/api/applications/**').as('submitApplication');

    affiliatePage.fillCommercialApplication({
      ...affiliateData.commercial,
      alternateEmail
    });
    affiliatePage.acceptSnomedTerms();
    affiliatePage.clickSubmit();

    affiliatePage.getReviewModal().should('be.visible');
    affiliatePage.confirmReviewSubmission();

    cy.wait('@submitApplication').its('response.statusCode').should('be.oneOf', [200, 201]);
    cy.url({ timeout: 10000 }).should('include', '/userDashboard');
  });
});

