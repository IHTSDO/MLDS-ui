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
       * Logs in as the specified role and caches the browser session via cy.session().
       */
      loginAs(role: UserRole): Chainable<void>;

      /**
       * Polls Mailpit API for the latest email sent to the given recipient.
       */
      getLatestEmail(recipientEmail: string, subjectContains?: string): Chainable<MailpitMessage>;

      /**
       * Registers a new user, activates via Mailpit, and lands logged-in on /#/affiliateRegistration.
       */
      registerAndActivateUser(email: string, password: string): Chainable<void>;
    }
  }
}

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
      cy.visit('/#/login');
      cy.get('#username').clear().type(username);
      cy.get('#password').clear().type(password, { log: false });
      cy.get('[data-cy="login-submit-btn"]').click();
      cy.url().should('not.include', '/login');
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
  cy.intercept('POST', '**/api/register').as('registerAccount');
  cy.intercept('GET', '**/api/countries').as('getCountries');

  cy.visit('/#/register');
  cy.wait('@getCountries');
  cy.contains('[data-cy="register-confirm-email-label"]', 'E-mail (confirm)').should('be.visible');

  cy.get('[data-cy="register-country-input"]').should('be.visible').click().type('Ind', { delay: 150 });
  cy.get('body').then(($body) => {
    if ($body.find('[role="listbox"] [role="option"]').length === 0) {
      cy.wait(500);
      cy.get('[data-cy="register-country-input"]').type('{backspace}d', { delay: 150 });
    }
  });
  cy.get('[role="listbox"] [role="option"]', { timeout: 10000 })
    .contains(/^India$/)
    .click();

  cy.get('[data-cy="register-firstname-input"]').clear().type('Cypress');
  cy.get('[data-cy="register-lastname-input"]').clear().type('Affiliate');
  cy.get('[data-cy="register-email-input"]').clear().type(email);
  cy.get('[data-cy="register-confirm-email-input"]').clear().type(email);
  cy.get('[data-cy="register-password-input"]').clear().type(password, { log: false });
  cy.get('[data-cy="register-confirm-password-input"]').clear().type(password, { log: false });
  cy.get('[data-cy="register-tos-checkbox"]').check();
  cy.get('[data-cy="register-submit-btn"]').click();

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
    cy.get('[data-cy="activate-success-alert"]').should('be.visible');
  });

  cy.url({ timeout: 10000 }).should('include', '/affiliateRegistration');
});

