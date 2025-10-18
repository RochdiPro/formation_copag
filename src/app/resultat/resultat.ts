import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-resultat',
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule], // ← must include ReactiveFormsModule
  templateUrl: './resultat.html',
  styleUrl: './resultat.scss'
})
export class Resultat {

candidats: any[] = [];

  constructor(private http: HttpClient) {
    this.importCandidatsFromAssets()
  }

  importCandidatsFromAssets() {
    const url = 'assets/candidats.xlsx';
    this.http.get(url, { responseType: 'arraybuffer' }).subscribe(
      (data: ArrayBuffer) => {
        const workbook: XLSX.WorkBook = XLSX.read(data, { type: 'array' });
        const wsname: string = workbook.SheetNames[0];
        const ws: XLSX.WorkSheet = workbook.Sheets[wsname];
        const jsonData: any[] = XLSX.utils.sheet_to_json(ws, { defval: '' });

        this.candidats = jsonData.map(row => ({
          nom: row.nom || '',
          prenom: row.prenom || '',
          identite: row['identite'] || '',
          note: row.note || 0,
          code: row['code'] || ''
        }));
      },
      error => {
        console.error('Erreur lors de l’import', error);
        alert('Erreur lors de l’importation du fichier candidats.xlsx.');
      }
    );
  }

  printPage() {
    window.print();
  }
}
