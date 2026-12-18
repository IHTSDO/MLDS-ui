export interface AffiliateCommercialData {
  type: string;
  subType: string;
  agreementType: string;
  organizationName: string;
  organizationType: string;
  contactPhone: string;
  mobilePhone: string;
  address: string;
  city: string;
  postalCode: string;
  alternateEmail: string;
  currentUsage: string;
  plannedUsage: string;
  purpose: string;
  implementationStatus: string;
}

class AffiliateRegistrationPage {
  waitForFormLoaded() {
    return cy.get('[data-cy="affiliate-type-select"]', { timeout: 10000 }).should('be.visible');
  }

  selectUsageType(type: string) {
    cy.get('[data-cy="affiliate-type-select"]').select(type);
  }

  selectSubType(subType: string) {
    cy.get('[data-cy="affiliate-subtype-select"]').select(subType);
  }

  selectAgreementTypeIfVisible(agreementType: string) {
    cy.get('body').then(($body) => {
      if ($body.find('[data-cy="affiliate-agreement-type-select"]').length > 0) {
        cy.get('[data-cy="affiliate-agreement-type-select"]').select(agreementType);
      }
    });
  }

  getSubTypeSelect() {
    return cy.get('[data-cy="affiliate-subtype-select"]');
  }

  getOtherTextInput() {
    return cy.get('[data-cy="affiliate-other-text-input"]');
  }

  getOrganizationNameInput() {
    return cy.get('[data-cy="affiliate-org-name-input"]');
  }

  toggleSameAddress(check: boolean) {
    cy.get('body').then(($body) => {
      if ($body.find('[data-cy="affiliate-same-address-checkbox"]').length > 0) {
        const checkbox = cy.get('[data-cy="affiliate-same-address-checkbox"]');
        if (check) {
          checkbox.check();
        } else {
          checkbox.uncheck();
        }
      }
    });
  }

  getBillingAddressInput() {
    return cy.get('[data-cy="affiliate-billing-address-input"]');
  }

  fillCommercialApplication(data: AffiliateCommercialData) {
    this.selectUsageType(data.type);
    this.selectSubType(data.subType);
    this.selectAgreementTypeIfVisible(data.agreementType);

    cy.get('[data-cy="affiliate-contact-phone"] input').clear().type(data.contactPhone);
    cy.get('[data-cy="affiliate-mobile-phone"] input').clear().type(data.mobilePhone);

    cy.get('[data-cy="affiliate-org-name-input"]').clear().type(data.organizationName);
    cy.get('[data-cy="affiliate-org-type-select"]').select(data.organizationType);
    cy.get('[data-cy="affiliate-address-input"]').clear().type(data.address);
    cy.get('[data-cy="affiliate-city-input"]').clear().type(data.city);
    cy.get('[data-cy="affiliate-postal-code-input"]').clear().type(data.postalCode);

    this.toggleSameAddress(true);

    cy.get('[data-cy="affiliate-alternate-email-input"]').clear().type(data.alternateEmail);

    cy.get('[data-cy="usage-current-input"]').then(($el) => {
      if (!$el.is(':disabled')) {
        cy.wrap($el).clear().type(data.currentUsage);
        cy.get('[data-cy="usage-planned-input"]').clear().type(data.plannedUsage);
        cy.get('[data-cy="usage-purpose-input"]').clear().type(data.purpose);
        cy.get('[data-cy="usage-status-select"]').select(data.implementationStatus);
      }
    });
  }

  acceptSnomedTerms() {
    cy.get('[data-cy="affiliate-snomed-tc-checkbox"]').check();
  }

  clickSubmit() {
    cy.get('[data-cy="affiliate-submit-btn"]').click();
  }

  getFormError() {
    return cy.get('[data-cy="affiliate-form-error"]');
  }

  getReviewModal() {
    return cy.get('[data-cy="affiliate-review-modal"]');
  }

  confirmReviewSubmission() {
    cy.get('[data-cy="modal-submit-btn"]').click();
  }
}

export default AffiliateRegistrationPage;

