import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { BillComponent } from './bill.component';
import { BillingRecord, BillingService } from '../../services/billing.service';
import { of } from 'rxjs';
import { signal } from '@angular/core';
import { HomeService } from '../home-page/home-page-data.service';

describe('BillComponent', () => {
  let component: BillComponent;
  let fixture: ComponentFixture<BillComponent>;
  const billingRecords: BillingRecord[] = [
    {
      _rowIndex: 0,
      billNumber: 'BILL-001',
      customerName: 'Northwind Pharmacy',
      customerEmail: 'billing@example.com',
      type: 'Invoice',
      issueDate: '2026-11-01',
      dueDate: '2026-11-15',
      status: 'Paid',
      paymentMethod: 'Card',
      description: 'Medication order',
      quantity: 2,
      unitPrice: 50,
      taxRate: 10,
      subtotal: 100,
      taxAmount: 10,
      total: 110,
    },
    {
      _rowIndex: 1,
      billNumber: 'BILL-002',
      customerName: 'Acme Clinic',
      customerEmail: '',
      type: 'Service',
      issueDate: '2026-11-02',
      dueDate: '2026-11-16',
      status: 'Pending',
      paymentMethod: 'Cash',
      description: 'Consultation',
      quantity: 1,
      unitPrice: 40,
      taxRate: 0,
      subtotal: 40,
      taxAmount: 0,
      total: 40,
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BillComponent],
      providers: [
        {
          provide: BillingService,
          useValue: { getAll: () => of(billingRecords) },
        },
        {
          provide: HomeService,
          useValue: { eventSignal: signal(null) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BillComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should summarize paid and outstanding billings', () => {
    fixture.detectChanges();
    expect(component.totalBilled).toBe(150);
    expect(component.totalPaid).toBe(110);
    expect(component.totalOutstanding).toBe(40);
  });

  it('renders the grid and paginates more than 20 matching records', fakeAsync(() => {
    fixture.detectChanges();
    component.billings = Array.from({ length: 21 }, (_, index) => ({
      ...billingRecords[0],
      _rowIndex: index,
      billNumber: `BILL-${index + 1}`,
    }));
    component.updateTableData();
    fixture.detectChanges();
    tick();
    const history: HTMLElement = fixture.nativeElement.querySelector('.history-panel');
    const next = history.querySelector<HTMLButtonElement>('.tabulator-page[data-page="next"]');

    expect(history.querySelector('.tabulator-row')?.textContent).toContain('BILL-1');
    expect(next?.disabled).toBeFalse();
    next?.click();
    tick();
    expect(history.querySelector('.tabulator-row')?.textContent).toContain('BILL-21');
    expect(next?.disabled).toBeTrue();

    component.searchText = 'missing record';
    component.updateTableData();
    fixture.detectChanges();
    tick();
    expect(history.querySelector('.tabulator-footer')).not.toBeNull();
    expect(history.querySelector('.tabulator-row')).toBeNull();
  }));

  it('should filter billing history by status and customer search', () => {
    fixture.detectChanges();
    component.statusFilter = 'Pending';
    component.searchText = 'acme';

    expect(component.filteredBillings.map((billing) => billing.billNumber)).toEqual(['BILL-002']);
  });
});
