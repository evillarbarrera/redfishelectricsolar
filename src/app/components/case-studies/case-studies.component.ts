import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-case-studies',
  standalone: true,
  imports: [CommonModule, TranslateModule, ReactiveFormsModule],
  templateUrl: './case-studies.component.html',
  styleUrl: './case-studies.component.scss'
})
export class CaseStudiesComponent {
  private readonly submissionEmail = 'soporte@redfishelectricsolar.com';
  caseStudyForm: FormGroup;
  submitted = false;

  constructor(private fb: FormBuilder) {
    this.caseStudyForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      companyName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      city: [''],
      state: [''],
      zip: [''],
      country: [''],
      systemType: [''],
      whyFortress: [''],
      installationDate: [''],
      challenges: [''],
      feedback: [''],
      recommend: [''],
      consent: [false, Validators.requiredTrue]
    });
  }

  onSubmit() {
    this.submitted = true;
    if (this.caseStudyForm.valid) {
      const form = this.caseStudyForm.value;
      const fullName = `${form.firstName} ${form.lastName}`.trim();
      const subject = encodeURIComponent(`Case Study Submission - ${fullName || 'Installer'}`);

      const lines = [
        `First Name: ${form.firstName || ''}`,
        `Last Name: ${form.lastName || ''}`,
        `Company Name: ${form.companyName || ''}`,
        `Email: ${form.email || ''}`,
        `Phone: ${form.phone || ''}`,
        `City: ${form.city || ''}`,
        `State/Region: ${form.state || ''}`,
        `ZIP/Postal: ${form.zip || ''}`,
        `Country: ${form.country || ''}`,
        '',
        `System Type: ${form.systemType || ''}`,
        `Why Fortress: ${form.whyFortress || ''}`,
        `Installation Date: ${form.installationDate || ''}`,
        `Challenges: ${form.challenges || ''}`,
        `Feedback: ${form.feedback || ''}`,
        `Recommend: ${form.recommend || ''}`
      ];

      const body = encodeURIComponent(lines.join('\n'));
      window.location.href = `mailto:${this.submissionEmail}?subject=${subject}&body=${body}`;

      alert('Thank you for sharing your installation! Your submission has been received.');
      this.caseStudyForm.reset();
      this.submitted = false;
    } else {
      // Mark all as touched to show errors
      Object.keys(this.caseStudyForm.controls).forEach(key => {
        this.caseStudyForm.get(key)?.markAsTouched();
      });
    }
  }
}
