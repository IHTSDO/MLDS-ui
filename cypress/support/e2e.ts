import './commands';
import 'cypress-mochawesome-reporter/register';

Cypress.on('uncaught:exception', (err) => {
  // Ignore detached-iframe / third-party script errors during Cypress navigation or teardown
  if (err.message.includes("Cannot read properties of null (reading 'document')")) {
    return false;
  }
  return true;
});

