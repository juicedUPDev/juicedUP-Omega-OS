export const workspaceSync = {
  async fetchSheetData(token: string, spreadsheetId: string) {
    const metaRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets.properties`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const metaData = await metaRes.json();
    if (metaData.sheets && metaData.sheets.length > 0) {
      const firstSheetTitle = metaData.sheets[0].properties.title;
      const dataRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${firstSheetTitle}!A1:E10`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await dataRes.json();
      return data.values || [];
    }
    return [];
  },

  async fetchDocContent(token: string, documentId: string) {
    const res = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    let text = '';
    if (data.body && data.body.content) {
      data.body.content.forEach((element: any) => {
        if (element.paragraph) {
          element.paragraph.elements.forEach((el: any) => {
            if (el.textRun) text += el.textRun.content;
          });
        }
      });
    }
    return text || 'Empty document or unreadable format.';
  },

  async fetchFormResponses(token: string, formId: string) {
    const res = await fetch(`https://forms.googleapis.com/v1/forms/${formId}/responses`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
  },

  async fetchChatSpaces(token: string) {
    const res = await fetch('https://chat.googleapis.com/v1/spaces', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.error) {
      return { error: data.error.message };
    }
    return {
      spaces: (data.spaces || []).map((s: any) => ({
        name: s.name,
        displayName: s.displayName || 'Unnamed Space',
        type: s.spaceType || s.type
      }))
    };
  },

  async fetchTasks(token: string) {
    const listsRes = await fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const listsData = await listsRes.json();
    if (!listsData.items || listsData.items.length === 0) {
      return { error: "No task lists found." };
    }

    const primaryListId = listsData.items[0].id;
    const listTitle = listsData.items[0].title;
    
    const tasksRes = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${primaryListId}/tasks`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const tasksData = await tasksRes.json();
    
    return {
      list: listTitle,
      tasks: (tasksData.items || []).map((t: any) => ({
        title: t.title,
        status: t.status,
        due: t.due || 'No due date'
      }))
    };
  },

  async exportManifestToDrive(token: string, manifestData: object) {
    const boundary = '-------314159265358979323846';
    const delimiter = "\r\n--" + boundary + "\r\n";
    const close_delim = "\r\n--" + boundary + "--";

    const contentType = 'application/json';
    const metadata = {
      name: `JUICED_UP_MANIFEST_${new Date().toISOString().split('T')[0]}.json`,
      mimeType: contentType
    };

    const multipartRequestBody =
      delimiter +
      'Content-Type: application/json\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      'Content-Type: ' + contentType + '\r\n\r\n' +
      JSON.stringify(manifestData, null, 2) +
      close_delim;

    const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`
      },
      body: multipartRequestBody
    });

    return res.json();
  }
};
