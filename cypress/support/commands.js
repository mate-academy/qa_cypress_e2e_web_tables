/* eslint-disable cypress/unsafe-to-chain-command */
// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

Cypress.Commands.add('clickElement', (data) => {
  cy.get(data)
    .click();
});

Cypress.Commands.add('countWorkers', (workers) => {
  cy.get('.rt-tbody .rt-tr-group')
    .each(($rowGroup, index) => {
      if (!$rowGroup.find('.rt-tr.-padRow').length) {
        cy.wrap($rowGroup)
          .find('.rt-td')
          .then(($cells) => {
            const createdWorker = {
              index,
              firstName: $cells.eq(0).text(),
              lastName: $cells.eq(1).text(),
              age: parseInt($cells.eq(2).text()),
              email: $cells.eq(3).text(),
              salary: parseInt($cells.eq(4).text()),
              department: $cells.eq(5).text()
            };
            workers.push(createdWorker);
          });
      }
    });
});

Cypress.Commands.add('typeInputByPlaceholder', (text, placeholder) => {
  // eslint-disable-next-line cypress/unsafe-to-chain-command
  cy.get(`[placeholder="${placeholder}"]`)
    .clear()
    .type(text);
});

Cypress.Commands.add('clickSubmitButton', () => {
  cy.get('[type="submit"]')
    .click();
});

Cypress.Commands.add('assertNewUser',
  (worker) => {
    cy.contains('.rt-td', worker.firstName)
      .should('be.visible');
    cy.contains('.rt-td', worker.lastName)
      .should('be.visible');
    cy.contains('.rt-td', worker.age)
      .should('be.visible');
    cy.contains('.rt-td', worker.email)
      .should('be.visible');
    cy.contains('.rt-td', worker.salary)
      .should('be.visible');
    cy.contains('.rt-td', worker.department)
      .should('be.visible');
  });

Cypress.Commands.add('assertResultOfSearchedWorker', (searchString) => {
  cy.get('#searchBox')
    .clear()
    .type(searchString);
  cy.get('.rt-tbody')
    .should('be.visible')
    .within(() => {
      cy.get('.rt-tr-group:contains("' + searchString + '")')
        .as('foundRows')
        .should('have.length.at.least', 1)
        .first()
        .find('.rt-td')
        .contains(searchString)
        .should('be.visible');
    });

  cy.get('.rt-tbody')
    .find('.rt-noData')
    .should('not.exist');
});

Cypress.Commands.add('selectAmountOfRows', (option) => {
  cy.get('select')
    .select(option);
});

Cypress.Commands.add('assertAmountOfRows', (option) => {
  cy.get(`:nth-child(${option}) > .rt-tr > :nth-child(1)`)
    .should('exist');
});

Cypress.Commands.add('rowsSelectionInput', () => {
  cy.get('[aria-label="jump to page"]');
});

Cypress.Commands.add('previousButton', () => {
  cy.contains('.-btn', 'Previous');
});

Cypress.Commands.add('nextButton', () => {
  cy.contains('.-btn', 'Next');
});

Cypress.Commands.add('assertSwitchingPage', () => {
  cy.get(`:nth-child(2) > .rt-tr > :nth-child(1)`)
    .should('contain', '');
});
