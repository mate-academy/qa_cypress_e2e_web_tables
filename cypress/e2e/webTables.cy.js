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

describe('DemoQA Web Tables — full flow (robust)', () => {
  // helper: locate a row by any cell text (returns the .rt-tr-group)
  const findRowByText = (text) => {
    return cy.get('.rt-tbody').contains('.rt-td', text, { timeout: 10000 }).parents('.rt-tr-group');
  };

  // helper: remove every row by clicking the Delete button until none left
  const clearAllRows = () => {
    const deleteSel = '[title="Delete"]';
    function clickFirstIfExists() {
      cy.get('body').then($body => {
        if ($body.find(deleteSel).length > 0) {
          // click first visible delete then try again
          cy.get(deleteSel).first().click();
          // allow DOM update then recurse
          cy.wait(150);
          clickFirstIfExists();
        }
      });
    }
    clickFirstIfExists();
    // final assertion: there should be no remaining Delete buttons
    cy.get(deleteSel, { timeout: 10000 }).should('not.exist');
  };

  // helper: add a worker and verify it was added by searching its email
  const addWorker = (worker) => {
    cy.get('#addNewRecordButton').click();
    cy.get('#firstName').should('be.visible').clear().type(worker.firstName);
    cy.get('#lastName').clear().type(worker.lastName);
    cy.get('#userEmail').clear().type(worker.email);
    cy.get('#age').clear().type(String(worker.age));
    cy.get('#salary').clear().type(String(worker.salary));
    cy.get('#department').clear().type(worker.department);
    cy.get('#submit').click();

    // verify added by searching the unique email (more reliable than raw row counts)
    cy.get('#searchBox').clear().type(worker.email);
    cy.get('.rt-tbody').contains('.rt-td', worker.email, { timeout: 10000 }).should('exist');
  };

  beforeEach(() => {
    cy.visit(URL);
    // make tests deterministic: remove all existing rows so each test starts clean
    clearAllRows();
    // ensure search box is present and empty
    cy.get('#searchBox').should('exist').and('have.value', '');
  });

  it('should add a new worker and find it via search', () => {
    const worker = makeWorker('add');
    addWorker(worker);

    // confirm search by first name also works
    cy.get('#searchBox').clear().type(worker.firstName);
    cy.get('.rt-tbody').contains('.rt-td', worker.firstName).should('exist');
  });

  it('should delete a single worker', () => {
    const worker = makeWorker('del');
    addWorker(worker);

    // filter down to the row using email, then click Delete
    cy.get('#searchBox').clear().type(worker.email);
    findRowByText(worker.email).within(() => {
      cy.get('[title="Delete"]').click();
    });

    // confirm the worker is gone (search by email should NOT find it)
    cy.get('#searchBox').clear().type(worker.email);
    cy.get('.rt-tbody').should('not.contain', worker.email);
  });

  it('should delete ALL workers (click all delete buttons)', () => {
    // add a few rows to ensure multiple deletes exist
    const toAdd = [makeWorker('a'), makeWorker('b'), makeWorker('c')];
    toAdd.forEach(w => addWorker(w));

    // now clear all rows
    clearAllRows();

    // assert no delete buttons and table does not contain any of the added emails
    cy.get('[title="Delete"]').should('not.exist');
    toAdd.forEach(w => {
      cy.get('#searchBox').clear().type(w.email);
      cy.get('.rt-tbody').should('not.contain', w.email);
    });
  });

  it('should find a worker, edit it and validate updated row', () => {
    const worker = makeWorker('edit');
    addWorker(worker);

    // search by email (unique), click Edit
    cy.get('#searchBox').clear().type(worker.email);
    findRowByText(worker.email).within(() => {
      cy.get('[title="Edit"]').click();
    });

    // update lastName and salary
    const newLast = `${worker.lastName}-edited`;
    const newSalary = 9999;
    cy.get('#lastName').clear().type(newLast);
    cy.get('#salary').clear().type(String(newSalary));
    cy.get('#submit').click();

    // re-search by email and assert updated values in that row
    cy.get('#searchBox').clear().type(worker.email);
    findRowByText(worker.email).within(() => {
      // last name is column index 1 (FirstName=0, LastName=1)
      cy.get('.rt-td').eq(1).should('contain.text', newLast);
      // salary can be searched by content
      cy.get('.rt-td').contains(String(newSalary)).should('exist');
    });
  });

  it('should verify pagination & rows-per-page behavior', () => {
    // Ensure there are >5 records: add 6 temporary workers
    const workers = Array.from({ length: 6 }, (_, i) => makeWorker(`pg${i}`));
    workers.forEach(w => addWorker(w));

    // set rows-per-page to 5 (select dropdown)
    cy.get('select[aria-label="rows per page"]').select('5');

    // first page should have <= 5 visible rows
    cy.get('.rt-tbody .rt-tr-group').its('length').should('be.lte', 5);

    // click Next (if enabled) and assert next page has >= 1 row
    cy.contains('button', 'Next').then($btn => {
      if (!$btn.is(':disabled')) {
        cy.wrap($btn).click();
        cy.get('.rt-tbody .rt-tr-group').its('length').should('be.gte', 1);
      } else {
        cy.log('Next is disabled — not enough rows to paginate');
      }
    });

    // cleanup the workers we added
    workers.forEach(w => {
      cy.get('#searchBox').clear().type(w.email);
      cy.get('.rt-tbody').then($rows => {
        if ($rows.text().trim().length) {
          // if found, delete
          cy.get('[title="Delete"]').first().click();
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
      // assert that at least one table cell contains the searched value
      cy.get('.rt-tbody').contains('.rt-td', val, { timeout: 10000 }).should('exist');
    });
  });
});
