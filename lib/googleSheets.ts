import { google } from 'googleapis';

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

export async function getGoogleSheetsClient() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: SCOPES,
  });

  const client = await auth.getClient();
  const googleSheets = google.sheets({ version: 'v4', auth: client as any });
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;

  return { googleSheets, spreadsheetId };
}

// Helper to get rows from a specific sheet
export async function getSheetData(range: string) {
  const { googleSheets, spreadsheetId } = await getGoogleSheetsClient();
  const response = await googleSheets.spreadsheets.values.get({
    spreadsheetId,
    range,
  });
  return response.data.values || [];
}

// Helper to append a row
export async function appendSheetData(range: string, values: any[][]) {
  const { googleSheets, spreadsheetId } = await getGoogleSheetsClient();
  await googleSheets.spreadsheets.values.append({
    spreadsheetId,
    range,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values,
    },
  });
}

// Helper to update a row
export async function updateSheetData(range: string, values: any[][]) {
  const { googleSheets, spreadsheetId } = await getGoogleSheetsClient();
  await googleSheets.spreadsheets.values.update({
    spreadsheetId,
    range,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values,
    },
  });
}
