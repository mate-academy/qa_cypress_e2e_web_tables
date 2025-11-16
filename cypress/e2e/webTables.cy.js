/* eslint-disable cypress/unsafe-to-chain-command */
/* eslint-disable cypress/no-assigning-return-values */
/// <reference types='cypress' />

const generateWorker = require('../support/generateWorker');

const {
  firstName,
  lastName,
  email,
  age,
  salary,
  department

} = generateWorker();

describe('Web Tables page', () => {
  beforeEach(() => {
    cy.visit('/');
  });
  it('should add a new worker', () => {
    const worker = {
      firstName,
      lastName,
      email,
      age,
      salary,
      department

    };
    cy.clickElement('#addNewRecordButton');
    cy.typeInputByPlaceholder(firstName, 'First Name');
    cy.typeInputByPlaceholder(lastName, 'Last Name');
    cy.typeInputByPlaceholder(email, 'name@example.com');
    cy.typeInputByPlaceholder(age, 'Age');
    cy.typeInputByPlaceholder(salary, 'Salary');
    cy.typeInputByPlaceholder(department, 'Department');
    cy.clickSubmitButton();
    cy.assertNewUser(worker);
  });

  it('should delete selected worker', () => {
    const allWorkers = [];
    // eslint-disable-next-line cypress/unsafe-to-chain-command
    cy.get('.rt-tbody .rt-tr-group')
      .each(($rowGroup, index) => {
        if (!$rowGroup.find('.rt-tr.-padRow').length) {
          cy.wrap($rowGroup)
            .find('.rt-td')
            .then(($cells) => {
              const worker = {
                index,
                firstName: $cells.eq(0).text(),
                lastName: $cells.eq(1).text(),
                age: parseInt($cells.eq(2).text()),
                email: $cells.eq(3).text(),
                salary: parseInt($cells.eq(4).text()),
                department: $cells.eq(5).text()
              };
              allWorkers.push(worker);
            });
        }
      })
      .then(() => {
        const randomIndex = Math.floor(Math.random() * allWorkers.length);
        const randomWorker = allWorkers[randomIndex];
        cy.contains('.rt-tr-group', randomWorker.firstName)
          .find('[title="Delete"]')
          .click();
        cy.contains(
          '.rt-td', randomWorker.firstName).should('not.exist');
      });
  });

  it('should delete all workers', () => {
    const allWorkers = [];
    cy.countWorkers(allWorkers)
      .then(() => {
        allWorkers.forEach(() => {
          cy.get(`[title="Delete"]`)
            .first()
            .click();
        });

        cy.get('.rt-noData')
          .should('be.visible')
          .and('contain', 'No rows found');
      });
  });
  it('should find worked in search field and edit it', () => {
    const worker = {
      firstName,
      lastName,
      email,
      age,
      salary,
      department

    };
    cy.get('#searchBox')
      .type('Cierra');
    cy.get('#edit-record-1')
      .click();
    cy.typeInputByPlaceholder(firstName, 'First Name');
    cy.typeInputByPlaceholder(lastName, 'Last Name');
    cy.typeInputByPlaceholder(email, 'name@example.com');
    cy.typeInputByPlaceholder(age, 'Age');
    cy.typeInputByPlaceholder(salary, 'Salary');
    cy.typeInputByPlaceholder(department, 'Department');
    cy.clickSubmitButton();
    cy.assertNewUser(worker);
  });

  it('should not accept letters in salary input in submit form', () => {
    cy.get('#edit-record-1')
      .click();
    cy.typeInputByPlaceholder('2000aaddd', 'Salary');
    cy.clickSubmitButton();
    cy.get('.modal-body')
      .should('be.visible');
  });

  it(`should not accept email without dot, '@' and spaces`, () => {
    cy.get('#edit-record-1')
      .click();
    cy.typeInputByPlaceholder('Cierra@examplecom', 'name@example.com');
    cy.clickSubmitButton();
    cy.get('.modal-body')
      .should('be.visible');
    cy.typeInputByPlaceholder('Cierra@example     com', 'name@example.com');
    cy.clickSubmitButton();
    cy.get('.modal-body')
      .should('be.visible');
    cy.typeInputByPlaceholder('Cierraexample.com', 'name@example.com');
    cy.clickSubmitButton();
    cy.get('.modal-body')
      .should('be.visible');
  });

  it('should find workers for all column values', () => {
    const allWorkers = [];
    cy.countWorkers(allWorkers)
      .then(() => {
        const lastWorker = allWorkers[allWorkers.length - 1];

        cy.assertResultOfSearchedWorker(lastWorker.firstName);
        cy.assertResultOfSearchedWorker(lastWorker.lastName);
        cy.assertResultOfSearchedWorker(lastWorker.age);
        cy.assertResultOfSearchedWorker(lastWorker.email);
        cy.assertResultOfSearchedWorker(lastWorker.salary);
        cy.assertResultOfSearchedWorker(lastWorker.department);
      });
  });

  it('should adjust rows count selection', () => {
    const rowsSelection = [
      '5', '10', '25', '50', '100'
    ];

    rowsSelection.forEach((option) => {
      cy.selectAmountOfRows(option);
      cy.assertAmountOfRows(option);
    });
  });

  it('should have worked pagination', () => {
    [1, 2, 3].forEach(() => {
      cy.clickElement('#addNewRecordButton');
      cy.typeInputByPlaceholder(firstName, 'First Name');
      cy.typeInputByPlaceholder(lastName, 'Last Name');
      cy.typeInputByPlaceholder(email, 'name@example.com');
      cy.typeInputByPlaceholder(age, 'Age');
      cy.typeInputByPlaceholder(salary, 'Salary');
      cy.typeInputByPlaceholder(department, 'Department');
      cy.clickSubmitButton();
    });

    cy.selectAmountOfRows('5');
    cy.rowsSelectionInput()
      .clear()
      .type('2' + '{enter}');
    cy.assertSwitchingPage();
    cy.previousButton()
      .click();
    cy.rowsSelectionInput()
      .should('have.value', '1');
    cy.nextButton()
      .click();
    cy.rowsSelectionInput()
      .should('have.value', '2');
  });
});
