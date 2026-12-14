export type UserRole = 'AFFILIATE' | 'STAFF' | 'MEMBER' | 'ADMIN';

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Logs in as the specified role and caches the browser session via cy.session().
       */
      loginAs(role: UserRole): Chainable<void>;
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
      cy.visit('/login');
      cy.get('input[name="username"], input[formControlName="username"]')
        .first()
        .clear()
        .type(username);
      cy.get('input[name="password"], input[formControlName="password"]')
        .first()
        .clear()
        .type(password, { log: false });
      cy.get('button[type="submit"]').click();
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

