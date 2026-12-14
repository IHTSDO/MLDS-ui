import RegisterPage from '../../pages/RegisterPage';
import PasswordResetPage from '../../pages/PasswordResetPage';
import ActivatePage from '../../pages/ActivatePage';
import authData from '../../fixtures/auth.json';

const registerPage = new RegisterPage();
const passwordResetPage = new PasswordResetPage();
const activatePage = new ActivatePage();

describe('Module 1: Registration, Activation & Password Reset', () => {
  it('shows validation errors when submitting an empty registration form', () => {
    registerPage.visit();
    registerPage.submit();
    registerPage.getValidationMessages().should('have.length.greaterThan', 0);
  });

  it('validates mismatched email and password on registration form', () => {
    const uniqueEmail = `cypress.test.${Date.now()}@example.com`;
    registerPage.visit();
    registerPage.fillForm({
      countrySearch: authData.registration.countrySearch,
      country: authData.registration.country,
      firstName: authData.registration.firstName,
      lastName: authData.registration.lastName,
      email: uniqueEmail,
      confirmEmail: 'different.email@example.com',
      password: authData.registration.password,
      confirmPassword: 'DifferentPassword@123',
      acceptTos: false
    });
    registerPage.submit();
    registerPage.getValidationMessages().should('have.length.greaterThan', 0);
  });

  it('shows exclusion modal when selecting an excluded member country', () => {
    registerPage.visit().then(() => {
      registerPage.selectCountry('United Kin', 'United Kingdom');
      registerPage.getExclusionModal().should('be.visible');
      registerPage.cancelExclusionModal();
      registerPage.getExclusionModal().should('not.exist');
    });
  });

  it('shows validation error on Request Password Reset for invalid email', () => {
    passwordResetPage.visitRequestReset();
    passwordResetPage.enterResetEmail(authData.invalidResetEmail);
    passwordResetPage.getValidationMessages().should('be.visible');
  });

  it('navigates back to login from Request Password Reset', () => {
    passwordResetPage.visitRequestReset();
    passwordResetPage.getBackToLoginLink().click();
    cy.url().should('include', '/login');
  });

  it('shows validation and error alert on Reset Password for mismatch or invalid token', () => {
    passwordResetPage.visitResetPassword('invalid-reset-token');
    passwordResetPage.fillNewPassword('TestPass@123', 'DifferentPass@123');
    passwordResetPage.getValidationMessages().should('be.visible');

    cy.intercept('POST', '**/api/passwordReset/invalid-reset-token').as('resetInvalid');
    passwordResetPage.submitNewPassword('TestPass@123', 'TestPass@123');
    cy.wait('@resetInvalid');
    passwordResetPage.getErrorAlert().should('be.visible');
  });

  it('shows error alert when activating with an invalid key', () => {
    activatePage.visit('invalid-cypress-activation-key');
    activatePage.getErrorAlert().should('be.visible');
  });
});

