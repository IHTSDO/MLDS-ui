import LandingPage from '../../pages/LandingPage';
import LoginPage from '../../pages/LoginPage';
import authData from '../../fixtures/auth.json';

const landingPage = new LandingPage();
const loginPage = new LoginPage();

describe('Module 1: Landing Page, Login & Route Guards', () => {
  beforeEach(() => {
    cy.clearAllCookies();
    cy.clearAllLocalStorage();
  });

  it('displays the landing page with Register and Login links', () => {
    landingPage.visit();
    landingPage.getTitle().should('be.visible');
    landingPage.getRegisterLink().should('be.visible');
    landingPage.getLoginLink().should('be.visible');
  });

  it('navigates from landing page to login page', () => {
    landingPage.visit();
    landingPage.clickLogin();
    cy.url().should('include', '/login');
    loginPage.getUsernameInput().should('be.visible');
  });

  it('keeps Login button disabled when username is empty', () => {
    loginPage.visit();
    loginPage.getSubmitButton().should('be.disabled');
  });

  it('shows an error alert for invalid credentials', () => {
    loginPage.visit();
    loginPage.login(authData.invalidLogin.username, authData.invalidLogin.password);
    loginPage.getErrorAlert().should('be.visible');
  });

  it('redirects unauthenticated users away from protected routes', () => {
    cy.visit('/#/userDashboard');
    cy.url().should('not.include', '/userDashboard');
  });

  it('navigates to Request Password Reset from Login page', () => {
    loginPage.visit();
    loginPage.getForgotPasswordLink().click();
    cy.url().should('include', '/requestPasswordReset');
  });

  it('toggles IMS login mode when entering a non-email username', () => {
    loginPage.visit();
    loginPage.enterUsername('ims_staff_user');
    loginPage.getPasswordInput().should('be.disabled');
    loginPage.getSubmitButton().should('contain.text', 'Login to IMS');

    loginPage.enterUsername('affiliate@example.com');
    loginPage.getPasswordInput().should('not.be.disabled');
    loginPage.getSubmitButton().should('contain.text', 'Login');
  });

  it('loads member-branded landing page when visiting /landing/:memberKey', () => {
    cy.intercept('GET', '**/api/members').as('getMembers');
    landingPage.visit('IHTSDO');
    cy.wait('@getMembers');
    landingPage.getTitle().should('be.visible');
  });

  it('logs in as Affiliate user and logs out when credentials are configured', function () {
    const username = Cypress.env('AFFILIATE_USERNAME');
    const password = Cypress.env('AFFILIATE_PASSWORD');

    if (!username || !password) {
      this.skip();
    }

    loginPage.visit();
    loginPage.login(username, password);
    cy.url().should('not.include', '/login');

    cy.visit('/#/logout');
    cy.url().should('include', '/login');
  });
});

