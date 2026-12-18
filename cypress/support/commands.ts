import RegisterPage from '../pages/RegisterPage';
import ActivatePage from '../pages/ActivatePage';

export type UserRole = 'AFFILIATE' | 'STAFF' | 'MEMBER' | 'ADMIN';

export interface MailpitMessage {
  ID: string;
  Subject: string;
  Text: string;
  HTML: string;
  To: Array<{ Address: string; Name: string }>;
}

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Logs in with explicit email/username and password without cy.session().
       */
      loginWithCredentials(username: string, password: string): Chainable<void>;

      /**
       * Logs in as the specified role and caches the browser session via cy.session().
       */
      loginAs(role: UserRole): Chainable<void>;

      /**
       * Polls Mailpit API for the latest email sent to the given recipient.
       */
      getLatestEmail(recipientEmail: string, subjectContains?: string): Chainable<MailpitMessage>;

      /**
       * Logs out (handling Keycloak confirmation if logged in via IMS).
       */
      logout(): Chainable<void>;

      /**
       * Registers a new user, activates via Mailpit, and lands logged-in on /#/affiliateRegistration.
       */
      registerAndActivateUser(email: string, password: string): Chainable<void>;
    }
  }
}

function performLogin(username: string, password: string) {
  cy.visit('/#/login');
  cy.url({ timeout: 10000 }).should('include', '/login');

  if (!username.includes('@')) {
    // Derive Keycloak origin from /authoring-services/ui-configuration before redirecting
    cy.request('/authoring-services/ui-configuration').then((res) => {
      const imsEndpoint = res.body?.endpoints?.imsEndpoint;
      const imsUrl = new URL(imsEndpoint);
      let keycloakHost = imsUrl.hostname;
      if (keycloakHost.includes('prod-ims.') || keycloakHost.startsWith('ims.')) {
        keycloakHost = keycloakHost.replace('prod-ims.', 'snoauth.').replace('ims.', 'snoauth.');
      } else if (keycloakHost.includes('-ims.')) {
        keycloakHost = keycloakHost.replace('-ims.', '-snoauth.');
      }
      const keycloakOrigin = `${imsUrl.protocol}//${keycloakHost}`;

      cy.get('#username').clear().type(username).blur();
      cy.get('[data-cy="login-submit-btn"]').should('contain.text', 'Login to IMS').click();

      cy.origin(keycloakOrigin, { args: { username, password } }, ({ username: u, password: p }) => {
        cy.get('#username', { timeout: 15000 }).clear().type(u);
        cy.get('#password').clear().type(p, { log: false });
        cy.get('#kc-login').click();
      });
    });
    cy.url({ timeout: 20000 }).should('include', 'local.ihtsdotools.org');
    cy.url({ timeout: 20000 }).should('match', /\/#\/(pendingApplications|userDashboard|ihtsdoReleases)/);
    return;
  }

  cy.get('#username').clear().type(username).blur();
  cy.get('#password').should('not.be.disabled').clear().type(password, { log: false });
  cy.get('[data-cy="login-submit-btn"]').click();
  cy.url({ timeout: 15000 }).should('not.include', '/login');
}

Cypress.Commands.add('loginWithCredentials', (username: string, password: string) => {
  performLogin(username, password);
});

Cypress.Commands.add('logout', () => {
  cy.request({ method: 'GET', url: '/app/logout', failOnStatusCode: false });
  cy.clearAllCookies();
  cy.clearAllLocalStorage();
  cy.clearAllSessionStorage();
  cy.visit('/#/login');
  cy.url({ timeout: 10000 }).should('include', '/login');
});

Cypress.Commands.add('loginAs', (role: UserRole) => {
  const username = Cypress.env(`${role}_USERNAME`);
  const password = Cypress.env(`${role}_PASSWORD`);

  if (!username || !password) {
    throw new Error(
      `Missing credentials for role "${role}". Please set ${role}_USERNAME and ${role}_PASSWORD in cypress.env.json.`
    );
  }

  cy.session(
    [role, username],
    () => {
      performLogin(username, password);
    },
    {
      validate() {
        cy.getAllCookies().then((cookies) => {
          const hasStorage =
            window.localStorage.length > 0 || window.sessionStorage.length > 0;
          expect(cookies.length > 0 || hasStorage).to.eq(true);
        });
      }
    }
  );
});

Cypress.Commands.add(
  'getLatestEmail',
  (recipientEmail: string, subjectContains?: string): Cypress.Chainable<MailpitMessage> => {
    const mailpitUrl = Cypress.env('MAILPIT_URL') || 'http://localhost:8025';
    const maxAttempts = 10;
    const retryDelayMs = 500;

    const findMessage = (attempt: number): Cypress.Chainable<MailpitMessage> => {
      return cy
        .request<{ messages: Array<{ ID: string; Subject: string; To: Array<{ Address: string }> }> }>({
          method: 'GET',
          url: `${mailpitUrl}/api/v1/messages`,
          failOnStatusCode: true
        })
        .then((res) => {
          const messages = res.body?.messages || [];
          const match = messages.find((m) => {
            const toMatch = (m.To || []).some(
              (t) => t.Address?.toLowerCase() === recipientEmail.toLowerCase()
            );
            const subjectMatch = subjectContains
              ? m.Subject?.toLowerCase().includes(subjectContains.toLowerCase())
              : true;
            return toMatch && subjectMatch;
          });

          if (match) {
            return cy
              .request<MailpitMessage>(`${mailpitUrl}/api/v1/message/${match.ID}`)
              .then((detailRes) => detailRes.body);
          }

          if (attempt >= maxAttempts) {
            throw new Error(
              `No Mailpit email found for "${recipientEmail}"${
                subjectContains ? ` with subject containing "${subjectContains}"` : ''
              } after ${maxAttempts} attempts.`
            );
          }

          return cy.wait(retryDelayMs, { log: false }).then(() => findMessage(attempt + 1));
        });
    };

    return findMessage(1);
  }
);

Cypress.Commands.add('registerAndActivateUser', (email: string, password: string) => {
  const registerPage = new RegisterPage();
  const activatePage = new ActivatePage();

  cy.intercept('POST', '**/api/register').as('registerAccount');

  registerPage.visit();
  registerPage.fillForm({
    countrySearch: 'Ind',
    country: 'India',
    firstName: 'Cypress',
    lastName: 'Affiliate',
    email,
    confirmEmail: email,
    password,
    confirmPassword: password,
    acceptTos: true
  });
  registerPage.submit();

  cy.wait('@registerAccount').its('response.statusCode').should('be.oneOf', [200, 201]);
  cy.url().should('include', '/emailVerification');

  cy.getLatestEmail(email).then((msg) => {
    const body = msg.HTML || msg.Text || '';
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

  cy.url({ timeout: 10000 }).should('include', '/affiliateRegistration');
});

