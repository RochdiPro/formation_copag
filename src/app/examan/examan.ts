import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';

interface DataRow {
  defaut: string;
  image: string;
  'correct 1': string;
  'correct 2': string;
  'correct 3': string;
  'correct 4': string;
  'reponse 1': string;
  'reponse 2': string;
  'reponse 3': string;
  'reponse 4': string;
  [key: string]: any;
}

@Component({
  selector: 'app-examan',
  imports: [FormsModule, CommonModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './examan.html',
  styleUrl: './examan.scss'
})
export class Examan {
  data: DataRow[] = [];
  candidatNom: string = '';
  today = new Date();
  examStarted = false;
  minutes = 0;
  seconds = 0;
  private timer: any;

  constructor(private router: Router, private http: HttpClient) {
    this.importData();
  }

  printPage() {
    window.print();
  }

  startExam() {
    if (!this.candidatNom.trim()) {
      Swal.fire('Nom manquant', 'Veuillez saisir le nom du candidat avant de commencer.', 'warning');
      return;
    }
    this.examStarted = true;
    this.startTimer();
  }

  startTimer() {
    this.minutes = 0;
    this.seconds = 0;
    this.timer = setInterval(() => {
      this.seconds++;
      if (this.seconds === 60) {
        this.minutes++;
        this.seconds = 0;
      }
    }, 1000);
  }

 validateExam() {
  clearInterval(this.timer);
  this.examStarted = false;

  if (!this.candidatNom) {
    Swal.fire('Nom manquant', 'Veuillez entrer le nom du candidat avant de valider.', 'warning');
    return;
  }

  // Création de l'objet résultat
  const result = {
    nom: this.candidatNom,
    date: new Date().toISOString(),
    duree: `${this.minutes}m ${this.seconds}s`,
    reponses: this.data.map((q, index) => ({
      question: q.defaut,
      reponses: [1, 2, 3, 4]
        .filter(n => q['reponse ' + n])
        .map(n => ({
          texte: q['reponse ' + n],
          reponseUser: q['user' + n] ?? null,
          correcte: q['correct ' + n]
        }))
    }))
  };

  // Confirmation avant enregistrement
  Swal.fire({
    title: 'Terminer l\'examen ?',
    text: 'Voulez-vous enregistrer vos réponses ?',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Oui, enregistrer',
    cancelButtonText: 'Annuler'
  }).then((resultSwal) => {
    if (resultSwal.isConfirmed) {
      this.saveResultToFTP(result);
    }
  });
}


  saveResult(result: any) {
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    const fileName = `exam_result_${this.candidatNom.replace(/\s+/g, '_')}_${Date.now()}.json`;
    a.href = url;
    a.download = fileName;
    a.click();
    window.URL.revokeObjectURL(url);

    // ⚠️ Remarque :
    // Le navigateur ne peut pas écrire directement dans /assets/resultat.
    // Le fichier téléchargé peut ensuite être déplacé manuellement dans ce dossier.
  }

  importData() {
    const filePath = 'assets/data.xlsx';
    this.http.get(filePath, { responseType: 'arraybuffer' })
      .pipe(catchError(err => {
        Swal.fire('Erreur', `Le fichier "${filePath}" est introuvable ou inaccessible.`, 'error');
        return of(null);
      }))
      .subscribe(res => {
        if (!res) return;
        try {
          const workbook = XLSX.read(res, { type: 'array' });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData: DataRow[] = XLSX.utils.sheet_to_json(sheet, { defval: '' }) as DataRow[];
          this.data = jsonData;
        } catch (e) {
          Swal.fire('Erreur', 'Impossible de parser le fichier Excel.', 'error');
        }
      });
  }

  saveResultToFTP(result: any) {
    fetch('https://www.sms2i.com.tn/formation/saveResult.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result)
    })
      .then(res => res.json())
      .then(r => Swal.fire('Succès', `Résultat enregistré : ${r.file}`, 'success'))
      .catch(() => Swal.fire('Erreur', 'Impossible d’enregistrer le résultat.', 'error'));
  }

}
