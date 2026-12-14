import RegisterPage from '../../pages/RegisterPage';
import ActivatePage from '../../pages/ActivatePage';
import LoginPage from '../../pages/LoginPage';
import PasswordResetPage from '../../pages/PasswordResetPage';
import authData from '../../fixtures/auth.json';

const registerPage = new RegisterPage();
const activatePage = new ActivatePage();
const loginPage = new LoginPage();
const passwordResetPage = new PasswordResetPage();

describe('Module 1 E2E (Mailpit): Registration, Activation, Password Reset & Login', () => {
  const uniqueEmail = `cypress.e2e.${Date.now()}@example.com`;
  const initialPassword = authData.registration.password;
  const updatedPassword = `UpdatedPass@${Date.now()}`;
  const changedPassword = `ChangedPass@${Date.now()}`;

  it('registers a new user, activates via Mailpit email link, and logs in', () => {
    cy.intercept('POST', '**/api/register').as('registerAccount');

    registerPage.visit();
    registerPage.fillForm({
      countrySearch: authData.registration.countrySearch,
      country: authData.registration.country,
      firstName: authData.registration.firstName,
      lastName: authData.registration.lastName,
      email: uniqueEmail,
      confirmEmail: uniqueEmail,
      password: initialPassword,
      confirmPassword: initialPassword,
      acceptTos: true
    });
    registerPage.submit();

    cy.wait('@registerAccount').its('response.statusCode').should('be.oneOf', [200, 201]);
    cy.url().should('include', '/emailVerification');

    cy.getLatestEmail(uniqueEmail).then((email) => {
      const body = email.HTML || email.Text || '';
      const match = body.match(/activate\?key=([^"'\s<&]+)/i);
      const activationKey = match?.[1];

      expect(activationKey, 'Activation key in email').to.be.a('string').and.not.be.empty;

      cy.intercept('GET', '**/api/activate*').as('activateAccount');
      cy.window().then((win) => {
        win.location.hash = `#/activate?key=${activationKey}`;
      });
      cy.wait('@activateAccount').its('response.statusCode').should('eq', 200);
      activatePage.getSuccessAlert().should('be.visible');
    });

    // ActivateComponent auto-logs in and redirects to /affiliateRegistration after 2s
    cy.url({ timeout: 10000 }).should('include', '/affiliateRegistration');

    cy.visit('/#/logout');
    cy.url().should('include', '/login');

    loginPage.login(uniqueEmail, initialPassword);
    cy.url().should('not.include', '/login');

    cy.visit('/#/logout');
    cy.url().should('include', '/login');
  });

  it('requests a password reset, resets via Mailpit email token, and logs in with the new password', () => {
    cy.intercept('POST', '**/api/passwordReset').as('resetInit');

    passwordResetPage.visitRequestReset();
    passwordResetPage.requestReset(uniqueEmail);
    cy.wait('@resetInit').its('response.statusCode').should('be.oneOf', [200, 204]);

    cy.getLatestEmail(uniqueEmail, 'reset').then((email) => {
      const body = email.HTML || email.Text || '';
      const match = body.match(/resetPassword\?token=([^"'\s<&]+)/i);
      const resetToken = match?.[1];

      expect(resetToken, 'Password reset token in email').to.be.a('string').and.not.be.empty;

      cy.intercept('POST', `**/api/passwordReset/${resetToken}`).as('resetFinish');
      passwordResetPage.visitResetPassword(resetToken);
      passwordResetPage.submitNewPassword(updatedPassword, updatedPassword);
      cy.wait('@resetFinish').its('response.statusCode').should('be.oneOf', [200, 204]);
      passwordResetPage.getAlerts().should('be.visible');
    });

    loginPage.visit();
    loginPage.login(uniqueEmail, updatedPassword);
    cy.url().should('not.include', '/login');
  });

  it('shows error alert when registering with an already-registered email', () => {
    cy.intercept('POST', '**/api/register').as('duplicateRegister');

    registerPage.visit();
    registerPage.fillForm({
      countrySearch: authData.registration.countrySearch,
      country: authData.registration.country,
      firstName: authData.registration.firstName,
      lastName: authData.registration.lastName,
      email: uniqueEmail,
      confirmEmail: uniqueEmail,
      password: initialPassword,
      confirmPassword: initialPassword,
      acceptTos: true
    });
    registerPage.submit();

    cy.wait('@duplicateRegister').its('response.statusCode').should('be.gte', 304);
    registerPage.getErrorAlert().should('be.visible');
  });

  it('changes password from Change Password page and logs in with the new password', () => {
    loginPage.visit();
    loginPage.login(uniqueEmail, updatedPassword);
    cy.url().should('not.include', '/login');

    passwordResetPage.visitChangePassword();
    passwordResetPage.fillNewPassword(changedPassword, 'Mismatch@123');
    passwordResetPage.getValidationMessages().should('be.visible');

    cy.intercept('POST', '**/api/account/change_password').as('changePassword');
    passwordResetPage.submitNewPassword(changedPassword, changedPassword);
    cy.wait('@changePassword').its('response.statusCode').should('be.oneOf', [200, 204]);
    passwordResetPage.getAlerts().should('be.visible');

    cy.visit('/#/logout');
    cy.url().should('include', '/login');

    loginPage.login(uniqueEmail, changedPassword);
    cy.url().should('not.include', '/login');
  });
});
