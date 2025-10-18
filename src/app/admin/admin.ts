import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import * as XLSX from 'xlsx';
interface DataRow {
  defaut: string;
  image: string; // on affichera l'URL ou base64
  'correct 1': string;
  'correct 2': string;
  'correct 3': string;
  'correct 4': string;
  'reponse 1': string;
  'reponse 2': string;
  'reponse 3': string;
  'reponse 4': string;
}

@Component({
  selector: 'app-admin',
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule], // ← must include ReactiveFormsModule
  templateUrl: './admin.html',
  styleUrl: './admin.scss'
})

export class Admin {
  selectedMenu: string = 'config'; // menu par défaut
  // data: DataRow[] = [];
  errorMessage: string = '';
  data: any[] = [];

  constructor(private router: Router, private http: HttpClient) {
    this.importData()
    this.importCandidatsFromAssets()
  }

  electedMenu: string = 'config'; // menu par défaut

  selectMenu(menu: string) {
    this.selectedMenu = menu; // change juste le menu sélectionné
  }


  importData() {
    const filePath = 'assets/data.xlsx';
    this.http.get(filePath, { responseType: 'arraybuffer' })
      .pipe(catchError(err => {
        alert(`Erreur : le fichier "${filePath}" est introuvable ou inaccessible.`);
        return of(null);
      }))
      .subscribe(res => {
        if (!res) return;

        try {
          const workbook = XLSX.read(res, { type: 'array' });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData: DataRow[] = XLSX.utils.sheet_to_json(sheet, { defval: '' }) as DataRow[];

          if (!jsonData || jsonData.length === 0) {
            alert('Le fichier est vide ou mal formaté.');
            return;
          }

          this.data = jsonData;
        } catch (e) {
          alert('Impossible de parser le fichier Excel.');
        }
      });
  }

  exportData() {
    // Définir les colonnes (structure) même si data est vide
    const columns = [
      'defaut', 'image',
      'correct 1', 'correct 2', 'correct 3', 'correct 4',
      'reponse 1', 'reponse 2', 'reponse 3', 'reponse 4'
    ];

    // Si data est vide, créer un tableau avec un objet vide mais les colonnes présentes
    const exportArray = this.data.length > 0 ? this.data : [columns.reduce((acc, col) => ({ ...acc, [col]: '' }), {})];

    const worksheet = XLSX.utils.json_to_sheet(exportArray);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');

    XLSX.writeFile(workbook, 'data.xlsx');
    alert('Données exportées avec succès !');
  }


  /// ------------------------------
  candidats: any[] = [ ]

  // Importer directement depuis assets/candidats.xlsx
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

        // alert('Importation réussie depuis candidats.xlsx !');
      },
      error => {
        console.error('Erreur lors de l’import', error);
        alert('Erreur lors de l’importation du fichier candidats.xlsx.');
      }
    );
  }

  exportCandidats() {
    const columns = ['nom', 'prenom', 'identite', 'note', 'code'];
    const exportArray = this.candidats.length > 0
      ? this.candidats
      : [columns.reduce((acc, col) => ({ ...acc, [col]: '' }), {})];

    const worksheet = XLSX.utils.json_to_sheet(exportArray);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Candidats');
    XLSX.writeFile(workbook, 'candidats.xlsx');
    alert('Exportation réussie !');
  }


  goToConnexion() {
    this.router.navigate(['/connexion']);
  }
}


