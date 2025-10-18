import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-connexion',
   standalone: true, // ← IMPORTANT
  imports: [CommonModule, ReactiveFormsModule], // ← must include ReactiveFormsModule
  templateUrl: './connexion.html',
  styleUrl: './connexion.scss'
})
export class Connexion {

loginForm: FormGroup;
  errorMessage: string = '';

  constructor(private fb: FormBuilder, private router: Router) {
    this.loginForm = this.fb.group({
      code: ['', [Validators.required]]
    });
  }

  connecter() {
    const code = this.loginForm.value.code;

    if (code === '1') {
    this.router.navigate(['/admin']);      // page 1
    console.log("111")
  } else if (code === '2') {
    this.router.navigate(['/resultat']);   // page 2
  } else if (code === '3') {
    this.router.navigate(['/examan']);     // page 3
  } else {
    this.errorMessage = 'Code d’accès invalide';
  }
  }
}