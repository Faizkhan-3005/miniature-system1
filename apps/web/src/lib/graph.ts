/**
 * Microsoft Graph API helper for calendar focus blocking and Teams presence automation
 */

export interface GraphFocusBlock {
  subject: string;
  startDateTime: string;
  endDateTime: string;
  workspaceId: string;
}

export async function createFocusCalendarBlock(
  accessToken: string,
  block: GraphFocusBlock
) {
  const response = await fetch('https://graph.microsoft.com/v1.0/me/events', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      subject: `🎯 Focus: ${block.subject}`,
      body: {
        contentType: 'HTML',
        content: `ADHD Focus Block linked to FlowSticky workspace: ${block.workspaceId}`,
      },
      start: {
        dateTime: block.startDateTime,
        timeZone: 'UTC',
      },
      end: {
        dateTime: block.endDateTime,
        timeZone: 'UTC',
      },
      showAs: 'busy',
      categories: ['ADHD Focus Session'],
    }),
  });

  if (!response.ok) {
    throw new Error(`Graph API Event creation failed: ${response.statusText}`);
  }

  return await response.json();
}

export async function setTeamsFocusPresence(
  accessToken: string,
  isActive: boolean,
  activity: string = 'Focus Session Active'
) {
  const response = await fetch(
    'https://graph.microsoft.com/v1.0/me/presence/setUserPreferredPresence',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(
        isActive
          ? {
              availability: 'DoNotDisturb',
              activity: 'Focusing',
              expirationDuration: 'PT1H',
            }
          : {
              availability: 'Available',
              activity: 'Available',
              expirationDuration: 'PT0S',
            }
      ),
    }
  );

  if (!response.ok) {
    throw new Error(`Teams presence update failed: ${response.statusText}`);
  }

  return true;
}
