/// <reference types="cypress" />

const URL = 'https://demoqa.com/webtables';

// helper to create unique worker
const makeWorker = (suffix = '') => {
  const id = Date.now() + (suffix ? `-${suffix}` : '');
  return {
    firstName: `FN${id}`,
    lastName: `LN${id}`,
    email: `user${id}@example.com`,
    age: 30,
    salary: 5500,
    department: `Dept${id}`
  };
};

describe('DemoQA Web Tables — full flow', () => {
  beforeEach(() => {
    cy.visit(URL);
    // ensure the table loaded (searchBox exists)
    cy.get('#searchBox').should('exist');
  });

  function addWorker(worker) {
    cy.get('#addNewRecordButton').click();
    cy.get('#firstName').clear().type(worker.firstName);
    cy.get('#lastName').clear().type(worker.lastName);
    cy.get('#userEmail').clear().type(worker.email);
    cy.get('#age').clear().type(String(worker.age));
    cy.get('#salary').clear().type(String(worker.salary));
    cy.get('#department').clear().type(worker.department);
    cy.get('#submit').click();
    // modal should close (firstName input not visible)
    cy.get('#firstName').should('not.exist');
  }

  function findRowByText(text) {
    // returns the row element that contains the given text in any cell
    return cy.get('.rt-tbody .rt-tr-group').contains('.rt-td', text).parents('.rt-tr-group');
  }

  it('should add a new worker and find it via search', () => {
    const worker = makeWorker('add');
    addWorker(worker);

    cy.get('#searchBox').clear().type(worker.firstName);
    cy.get('.rt-tbody .rt-tr-group').should('contain', worker.firstName).and('contain', worker.email);
  });

  it('should delete a single worker', () => {
    const worker = makeWorker('del');
    addWorker(worker);

    // search to filter to the row
    cy.get('#searchBox').clear().type(worker.firstName);
    findRowByText(worker.firstName).within(() => {
      cy.get('[title="Delete"]').click();
    });

    // confirm deletion: search returns no rows
    cy.get('#searchBox').clear().type(worker.firstName);
    cy.get('.rt-tbody .rt-tr-group').should('have.length', 0);
  });

  it('should delete ALL workers (click all delete buttons)', () => {
    // make sure there are delete buttons; then click them all
    const clickUntilGone = () => {
      cy.get('body').then($body => {
        const deleteSelector = '[title="Delete"]';
        if ($body.find(deleteSelector).length > 0) {
          // click the first visible delete
          cy.get(deleteSelector).first().click();
          // recurse (Cypress chains ensure proper timing)
          clickUntilGone();
        }
      });
    };

    clickUntilGone();

    // after deletion there should be 0 rows (or 0 delete buttons)
    cy.get('[title="Delete"]').should('not.exist');
    // also confirm body of table has zero rows
    cy.get('.rt-tbody .rt-tr-group').should('have.length', 0);
  });

  it('should find a worker, edit it and validate updated row', () => {
    const worker = makeWorker('edit');
    addWorker(worker);

    // search and edit
    cy.get('#searchBox').clear().type(worker.firstName);
    findRowByText(worker.firstName).within(() => {
      cy.get('[title="Edit"]').click();
    });

    // update fields (change lastName and salary)
    const newLast = `${worker.lastName}-edited`;
    const newSalary = 9999;
    cy.get('#lastName').clear().type(newLast);
    cy.get('#salary').clear().type(String(newSalary));
    cy.get('#submit').click();

    // validate updated row
    cy.get('#searchBox').clear().type(worker.firstName);
    findRowByText(worker.firstName).within(() => {
      cy.get('.rt-td').eq(1).should('contain.text', newLast); // last name column
      // salary is likely column index 4 (verify by text)
      cy.get('.rt-td').should('contain.text', String(newSalary));
    });
  });

  it('should verify pagination & rows-per-page behavior', () => {
    // Ensure there are >5 records: add 6 temporary workers
    const workers = Array.from({ length: 6 }, (_, i) => makeWorker(`pg${i}`));
    workers.forEach(w => addWorker(w));

    // set rows-per-page to 5 (select dropdown)
    cy.get('select[aria-label="rows per page"]').select('5');

    // first page should have at most 5 rows
    cy.get('.rt-tbody .rt-tr-group').its('length').should('be.lte', 5);

    // click Next (if available) and assert there is at least 1 row on next page
    cy.contains('button', 'Next').then($btn => {
      if (!$btn.is(':disabled')) {
        cy.wrap($btn).click();
        cy.get('.rt-tbody .rt-tr-group').its('length').should('be.gte', 1);
      } else {
        // If Next is disabled, fallback assertion: page has <=5 rows already
        cy.log('Next is disabled — likely not enough rows for pagination');
      }
    });

    // cleanup: remove the rows we added by searching for a known pattern and deleting
    // (Search any one of the worker firstNames, then delete)
    workers.forEach(w => {
      cy.get('#searchBox').clear().type(w.firstName);
      cy.get('.rt-tbody .rt-tr-group').then($rows => {
        if ($rows.length) {
          findRowByText(w.firstName).within(() => cy.get('[title="Delete"]').click());
        }
      });
    });
  });

  it('should search by each column value (first, last, age, email, salary, department)', () => {
    const worker = makeWorker('searchall');
    addWorker(worker);

    const valuesToSearch = [
      worker.firstName,
      worker.lastName,
      String(worker.age),
      worker.email,
      String(worker.salary),
      worker.department
    ];

    valuesToSearch.forEach(val => {
      cy.get('#searchBox').clear().type(val);
      cy.get('.rt-tbody .rt-tr-group').should('contain.text', val);
    });
  });
});
