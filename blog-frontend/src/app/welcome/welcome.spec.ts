import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WelcomeComponent } from './welcome';  
import { FormsModule } from '@angular/forms';

describe('WelcomeComponent', () => {
  let component: WelcomeComponent;
  let fixture: ComponentFixture<WelcomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule, WelcomeComponent]  
    })
    .compileComponents();

    fixture = TestBed.createComponent(WelcomeComponent);  
    component = fixture.componentInstance;
    fixture.detectChanges();  
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});