export interface RegisterUserData {
  countrySearch?: string;
  country: string;
  firstName: string;
  lastName: string;
  email: string;
  confirmEmail?: string;
  password: string;
  confirmPassword?: string;
  acceptTos?: boolean;
}

class RegisterPage {
  visit() {
    cy.intercept('GET', '**/api/countries').as('getCountries');
    cy.visit('/#/register');
    cy.wait('@getCountries').then((interception) => {
      const count = Array.isArray(interception.response?.body)
        ? interception.response?.body.length
        : 0;
      cy.log(`Loaded countries: ${count}`);
    });
    return cy
      .contains('[data-cy="register-confirm-email-label"]', 'E-mail (confirm)')
      .should('be.visible');
  }

  selectCountry(searchText: string, optionText?: string) {
    const targetOption = optionText || searchText;
    const lastChar = searchText.slice(-1);

    cy.get('[data-cy="register-country-input"]')
      .should('be.visible')
      .click()
      .type(searchText, { delay: 150 });

    cy.get('body').then(($body) => {
      if ($body.find('[role="listbox"] [role="option"]').length === 0) {
        cy.wait(500);
        cy.get('[data-cy="register-country-input"]').type(`{backspace}${lastChar}`, { delay: 150 });
      }
    });

    const escapedOption = targetOption.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    cy.get('[role="listbox"] [role="option"]', { timeout: 10000 })
      .contains(new RegExp(`^${escapedOption}$`))
      .click();
    cy.get('[data-cy="register-country-input"]').should('have.value', targetOption);
  }

  fillForm(data: RegisterUserData) {
    if (data.country) {
      this.selectCountry(data.countrySearch || data.country, data.country);
    }
    if (data.firstName !== undefined) {
      cy.get('[data-cy="register-firstname-input"]').clear().type(data.firstName);
    }
    if (data.lastName !== undefined) {
      cy.get('[data-cy="register-lastname-input"]').clear().type(data.lastName);
    }
    if (data.email !== undefined) {
      cy.get('[data-cy="register-email-input"]').clear().type(data.email);
    }
    if (data.confirmEmail !== undefined) {
      cy.get('[data-cy="register-confirm-email-input"]').clear().type(data.confirmEmail);
    }
    if (data.password !== undefined) {
      cy.get('[data-cy="register-password-input"]').clear().type(data.password, { log: false });
    }
    if (data.confirmPassword !== undefined) {
      cy.get('[data-cy="register-confirm-password-input"]')
        .clear()
        .type(data.confirmPassword, { log: false });
    }
    if (data.acceptTos) {
      cy.get('[data-cy="register-tos-checkbox"]').check();
    }
  }

  submit() {
    cy.get('[data-cy="register-submit-btn"]').click();
  }

  getSuccessAlert() {
    return cy.get('[data-cy="register-success-alert"]');
  }

  getErrorAlert() {
    return cy.get('[data-cy="register-error-alert"]');
  }

  getValidationMessages() {
    return cy.get('[data-cy="register-validation-error"]');
  }

  getExclusionModal() {
    return cy.get('[data-cy="exclusion-modal"]');
  }

  cancelExclusionModal() {
    return cy.get('[data-cy="modal-cancel-btn"]').click();
  }
}

export default RegisterPage;
