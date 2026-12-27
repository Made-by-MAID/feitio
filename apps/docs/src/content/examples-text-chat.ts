import ChatComposer from '@feitio/astro/ChatComposer.astro';
import ChatThread from '@feitio/astro/ChatThread.astro';
import DiffView from '@feitio/astro/DiffView.astro';
import ProposalCard from '@feitio/astro/ProposalCard.astro';
import RichTextEditor from '@feitio/astro/RichTextEditor.astro';
import RichTextView from '@feitio/astro/RichTextView.astro';
import Stack from '@feitio/astro/Stack.astro';
import type { Locale } from '../i18n/ui.ts';
import { renderHtml } from '../lib/render.ts';
import { w } from './components/types.ts';

/**
 * The live examples of the text and conversation components (RichTextEditor, RichTextView, DiffView,
 * ChatThread, ChatComposer, ProposalCard), rendered by the components themselves. The thread and the
 * composer sit in a [data-demo-chat] box: DocPage plays the other side there.
 */

const NOTES = w(
  'Notas para a arte de **Versões fixas**:\n\n- um cadeado num pacote\n- nada de print de código',
  'Notes for the art of **Pinned versions**:\n\n- a lock on a package\n- no screenshots of code',
  'Notas para el arte de **Versiones fijas**:\n\n- un candado en un paquete\n- nada de capturas de código',
  'Notes pour le visuel de **Versions figées** :\n\n- un cadenas sur un paquet\n- pas de capture de code',
  'Notizen für das Bild zu **Feste Versionen**:\n\n- ein Schloss an einem Paket\n- keine Screenshots von Code',
);

const EDITOR_WORDS = {
  pt: {},
  en: {
    tools: 'Text tools',
    bold: 'Bold',
    italic: 'Italic',
    list: 'List',
    link: 'Link',
    address: 'Link address',
    apply: 'Add the link',
    cancel: 'Cancel',
  },
  es: {
    tools: 'Herramientas de texto',
    bold: 'Negrita',
    italic: 'Cursiva',
    list: 'Lista',
    link: 'Enlace',
    address: 'Dirección del enlace',
    apply: 'Poner el enlace',
    cancel: 'Cancelar',
  },
  fr: {
    tools: 'Outils de texte',
    bold: 'Gras',
    italic: 'Italique',
    list: 'Liste',
    link: 'Lien',
    address: 'Adresse du lien',
    apply: 'Mettre le lien',
    cancel: 'Annuler',
  },
  de: {
    tools: 'Textwerkzeuge',
    bold: 'Fett',
    italic: 'Kursiv',
    list: 'Liste',
    link: 'Link',
    address: 'Linkadresse',
    apply: 'Link setzen',
    cancel: 'Abbrechen',
  },
} satisfies Record<Locale, Record<string, string>>;

/** A post in thirteen lines, and its new version after "Ask for changes": line 6 changed. */
function postVersions(lang: Locale): { before: string; after: string } {
  const lines = [
    w(
      'Por oito meses meu agente de IA morou numa VM na nuvem.',
      'For eight months my AI agent lived on a cloud VM.',
      'Durante ocho meses mi agente de IA vivió en una VM en la nube.',
      'Pendant huit mois, mon agent IA a vécu sur une VM dans le cloud.',
      'Acht Monate lang lebte mein KI-Agent auf einer Cloud-VM.',
    ),
    w(
      'Respondia no Discord, escrevia meus posts e guardava minhas notas.',
      'It answered on Discord, wrote my posts and kept my notes.',
      'Respondía en Discord, escribía mis posts y guardaba mis notas.',
      'Il répondait sur Discord, écrivait mes posts et gardait mes notes.',
      'Er antwortete auf Discord, schrieb meine Beiträge und hielt meine Notizen.',
    ),
    w(
      'Todo mês a conta chegava, e todo mês eu pagava.',
      'Every month the bill came, and every month I paid it.',
      'Cada mes llegaba la factura, y cada mes la pagaba.',
      'Chaque mois la facture arrivait, et chaque mois je la payais.',
      'Jeden Monat kam die Rechnung, und jeden Monat zahlte ich sie.',
    ),
    w(
      'Até que uma noite ele voltou sozinho para a versão anterior.',
      'Then one night it rolled itself back, alone.',
      'Hasta que una noche volvió solo a la versión anterior.',
      'Puis une nuit, il est revenu tout seul à la version précédente.',
      'Dann setzte er sich eines Nachts allein zurück.',
    ),
    w(
      'Trouxe ele para casa, num Mac mini na minha mesa.',
      'I moved it home, to a Mac mini on my desk.',
      'Me lo traje a casa, a un Mac mini en mi mesa.',
      'Je l’ai ramené à la maison, sur un Mac mini posé sur mon bureau.',
      'Ich holte ihn nach Hause, auf einen Mac mini auf meinem Schreibtisch.',
    ),
    w(
      'Reinicia em dois segundos em vez de quarenta.',
      'Restarts in two seconds instead of forty.',
      'Reinicia en dos segundos en lugar de cuarenta.',
      'Il redémarre en deux secondes au lieu de quarante.',
      'Neustart in zwei Sekunden statt vierzig.',
    ),
    w(
      'Uma máquina que eu vejo, ouço e desligo da tomada.',
      'One machine I can see, hear and unplug.',
      'Una máquina que veo, oigo y desenchufo.',
      'Une machine que je vois, que j’entends et que je débranche.',
      'Eine Maschine, die ich sehe, höre und ausstecke.',
    ),
    w(
      'Os backups vão para um disco que é meu.',
      'The backups go to a disk I own.',
      'Las copias van a un disco que es mío.',
      'Les sauvegardes vont sur un disque à moi.',
      'Die Sicherungen gehen auf eine Platte, die mir gehört.',
    ),
    w(
      'A conta agora é a da luz.',
      'The bill is the electricity.',
      'La factura ahora es la de la luz.',
      'La facture, maintenant, c’est l’électricité.',
      'Die Rechnung ist jetzt der Strom.',
    ),
    w(
      'A caixa de areia ficou: todo script ainda roda numa caixa.',
      'The sandbox stayed: every script still runs in a box.',
      'El sandbox se quedó: cada script sigue corriendo en una caja.',
      'Le bac à sable est resté : chaque script tourne encore dans une boîte.',
      'Die Sandbox blieb: jedes Skript läuft noch in einer Kiste.',
    ),
    w(
      'Do que sinto falta: nada, até agora.',
      'What I miss: nothing, so far.',
      'Lo que echo de menos: nada, por ahora.',
      'Ce qui me manque : rien, pour l’instant.',
      'Was mir fehlt: bisher nichts.',
    ),
    w(
      'O que ganhei: sei onde ele mora.',
      'What I gained: I know where it lives.',
      'Lo que gané: sé dónde vive.',
      'Ce que j’ai gagné : je sais où il habite.',
      'Was ich gewonnen habe: Ich weiß, wo er wohnt.',
    ),
    w(
      '#selfhosting #ia',
      '#selfhosting #ai',
      '#selfhosting #ia',
      '#autohébergement #ia',
      '#selfhosting #ki',
    ),
  ].map((line) => line[lang]);
  const changed = w(
    'Reinicia em dois segundos, onde a VM levava quarenta.',
    'Restarts in two seconds, where the VM took forty.',
    'Reinicia en dos segundos, donde la VM tardaba cuarenta.',
    'Il redémarre en deux secondes, là où la VM en mettait quarante.',
    'Neustart in zwei Sekunden, wo die VM vierzig brauchte.',
  )[lang];
  return {
    before: lines.join('\n'),
    after: lines.map((line, i) => (i === 5 ? changed : line)).join('\n'),
  };
}

const DIFF_WORDS = {
  pt: {},
  en: {
    removed: 'Removed',
    added: 'Added',
    fold: '{n} unchanged lines',
    same: 'The two texts are the same.',
  },
  es: {
    removed: 'Quitada',
    added: 'Añadida',
    fold: '{n} líneas sin cambios',
    same: 'Los dos textos son iguales.',
  },
  fr: {
    removed: 'Retirée',
    added: 'Ajoutée',
    fold: '{n} lignes inchangées',
    same: 'Les deux textes sont identiques.',
  },
  de: {
    removed: 'Entfernt',
    added: 'Hinzugefügt',
    fold: '{n} unveränderte Zeilen',
    same: 'Die beiden Texte sind gleich.',
  },
} satisfies Record<Locale, Record<string, string>>;

const THREAD_WORDS = {
  pt: {},
  en: { retry: 'Send again', newMessages: 'New messages' },
  es: { retry: 'Enviar de nuevo', newMessages: 'Mensajes nuevos' },
  fr: { retry: 'Renvoyer', newMessages: 'Nouveaux messages' },
  de: { retry: 'Erneut senden', newMessages: 'Neue Nachrichten' },
} satisfies Record<Locale, Record<string, string>>;

const COMPOSER_WORDS = {
  pt: {},
  en: { hint: 'Enter sends · Shift+Enter breaks the line', send: 'Send', sending: 'Sending…' },
  es: { hint: 'Enter envía · Shift+Enter salta de línea', send: 'Enviar', sending: 'Enviando…' },
  fr: { hint: 'Entrée envoie · Maj+Entrée va à la ligne', send: 'Envoyer', sending: 'Envoi…' },
  de: {
    hint: 'Enter sendet · Umschalt+Enter bricht die Zeile um',
    send: 'Senden',
    sending: 'Wird gesendet…',
  },
} satisfies Record<Locale, Record<string, string>>;

const PROPOSAL_WORDS = {
  pt: {},
  en: {
    pending: 'Waiting for you',
    accepted: 'Accepted',
    refused: 'Refused',
    accept: 'Accept',
    refuse: 'Refuse',
    reason: 'Why refuse? (optional)',
  },
  es: {
    pending: 'Esperándote',
    accepted: 'Aceptada',
    refused: 'Rechazada',
    accept: 'Aceptar',
    refuse: 'Rechazar',
    reason: '¿Por qué rechazar? (opcional)',
  },
  fr: {
    pending: 'En attente de vous',
    accepted: 'Acceptée',
    refused: 'Refusée',
    accept: 'Accepter',
    refuse: 'Refuser',
    reason: 'Pourquoi refuser ? (facultatif)',
  },
  de: {
    pending: 'Wartet auf dich',
    accepted: 'Angenommen',
    refused: 'Abgelehnt',
    accept: 'Annehmen',
    refuse: 'Ablehnen',
    reason: 'Warum ablehnen? (optional)',
  },
} satisfies Record<Locale, Record<string, string>>;

const YOU = w('Você', 'You', 'Tú', 'Vous', 'Du');
const CHAT_LABEL = w(
  'Conversa com a MAID',
  'Conversation with MAID',
  'Conversación con MAID',
  'Conversation avec MAID',
  'Gespräch mit MAID',
);
const COMPOSER_LABEL = w(
  'Mensagem para a MAID',
  'Message to MAID',
  'Mensaje para MAID',
  'Message à MAID',
  'Nachricht an MAID',
);
const WRITE = w(
  'Escreva para a MAID',
  'Write to MAID',
  'Escribe a MAID',
  'Écrivez à MAID',
  'Schreib MAID',
);
const WRITING = w('Escrevendo…', 'Writing…', 'Escribiendo…', 'Écriture…', 'Schreibt…');

/** The box the docs' stand-in for MAID answers in: its words go in data attributes. */
function demoChat(lang: Locale, html: string, tall = false): string {
  const answer = w(
    'Anotado. Mando a nova versão em seguida.',
    'Noted. I will send the new version next.',
    'Anotado. Te mando la nueva versión enseguida.',
    'Noté. J’envoie la nouvelle version ensuite.',
    'Notiert. Ich schicke gleich die neue Fassung.',
  )[lang];
  const decided = w('agora', 'now', 'ahora', 'maintenant', 'jetzt')[lang];
  const accepted = w(
    'Você aceitou',
    'You accepted',
    'Aceptaste',
    'Vous avez accepté',
    'Du hast angenommen',
  )[lang];
  const refused = w(
    'Você recusou',
    'You refused',
    'Rechazaste',
    'Vous avez refusé',
    'Du hast abgelehnt',
  )[lang];
  return `<div class="feitio-stack demo-chat" data-gap="3"${tall ? ' data-tall' : ''} data-demo-chat data-you="${YOU[lang]}" data-writing="${WRITING[lang]}" data-answer="${answer}" data-now="${decided}" data-accepted="${accepted}" data-refused="${refused}">${html}</div>`;
}

async function proposals(lang: Locale): Promise<string> {
  const words = PROPOSAL_WORDS[lang];
  const ask = w(
    'Posso mudar estas duas coisas:',
    'I can change these two things:',
    'Puedo cambiar estas dos cosas:',
    'Je peux changer ces deux choses :',
    'Ich kann diese zwei Dinge ändern:',
  )[lang];
  const today = w('hoje', 'today', 'hoy', 'aujourd’hui', 'heute')[lang];
  return renderHtml(
    ChatThread,
    {
      id: `ex-proposals-${lang}`,
      label: CHAT_LABEL[lang],
      words: THREAD_WORDS[lang],
      messages: [
        { id: 'm1', from: 'them', who: 'MAID', text: ask },
        {
          id: 'm2',
          from: 'them',
          who: 'MAID',
          text: w(
            'Antes, hoje:',
            'Earlier today:',
            'Antes, hoy:',
            'Plus tôt aujourd’hui :',
            'Heute, früher:',
          )[lang],
        },
      ],
    },
    {
      m1: await renderHtml(ProposalCard, {
        id: `ex-pc-move-${lang}`,
        title: w(
          'Mover “Versões fixas” para terça',
          'Move “Pinned versions” to Tuesday',
          'Mover “Versiones fijas” al martes',
          'Déplacer « Versions figées » à mardi',
          '„Feste Versionen“ auf Dienstag verschieben',
        )[lang],
        changes: [
          w(
            'De qui 17 dez, 09:00',
            'From Thu 17 Dec, 09:00',
            'Del jue 17 dic, 09:00',
            'Du jeu. 17 déc., 09:00',
            'Von Do., 17. Dez., 09:00',
          )[lang],
          w(
            'Para ter 22 dez, 09:00',
            'To Tue 22 Dec, 09:00',
            'Al mar 22 dic, 09:00',
            'Au mar. 22 déc., 09:00',
            'Auf Di., 22. Dez., 09:00',
          )[lang],
        ],
        askReason: true,
        words,
      }),
      m2:
        (await renderHtml(ProposalCard, {
          id: `ex-pc-ok-${lang}`,
          status: 'accepted',
          title: w(
            'Trocar a arte do post',
            'Replace the post’s art',
            'Cambiar el arte del post',
            'Remplacer le visuel du post',
            'Das Bild des Beitrags ersetzen',
          )[lang],
          record: `${w('Você aceitou', 'You accepted', 'Aceptaste', 'Vous avez accepté', 'Du hast angenommen')[lang]} · ${today}, 09:20`,
          words,
        })) +
        (await renderHtml(ProposalCard, {
          id: `ex-pc-no-${lang}`,
          status: 'refused',
          title: w(
            'Encurtar o texto para 150 palavras',
            'Shorten the text to 150 words',
            'Acortar el texto a 150 palabras',
            'Raccourcir le texte à 150 mots',
            'Den Text auf 150 Wörter kürzen',
          )[lang],
          record: `“${w('Perde a parte da caixa de areia.', 'It loses the part about the sandbox.', 'Pierde la parte del sandbox.', 'Il perd la partie sur le bac à sable.', 'Der Teil über die Sandbox geht verloren.')[lang]}” · ${today}, 09:22`,
          words,
        })),
    },
  );
}

export async function textChatExamples(
  slug: string,
  lang: Locale,
): Promise<Record<string, string> | undefined> {
  if (slug === 'richtexteditor') {
    const label = w(
      'Notas para a arte',
      'Notes for the art',
      'Notas para el arte',
      'Notes pour le visuel',
      'Notizen für das Bild',
    )[lang];
    return {
      'rte-notes': await renderHtml(
        Stack,
        { gap: 2 },
        `<span class="feitio-label" id="ex-rte-label">${label}</span>${await renderHtml(
          RichTextEditor,
          {
            id: 'ex-rte',
            name: 'notes',
            labelledBy: 'ex-rte-label',
            value: NOTES[lang],
            words: EDITOR_WORDS[lang],
          },
        )}`,
      ),
    };
  }
  if (slug === 'richtextview')
    return { 'rtv-notes': await renderHtml(RichTextView, { value: NOTES[lang] }) };
  if (slug === 'diffview')
    return {
      'diff-post': await renderHtml(DiffView, {
        ...postVersions(lang),
        label: w(
          'Mudanças no post',
          'Changes to the post',
          'Cambios en el post',
          'Changements du post',
          'Änderungen am Beitrag',
        )[lang],
        words: DIFF_WORDS[lang],
      }),
    };
  if (slug === 'chatthread') {
    const thread = await renderHtml(ChatThread, {
      id: `ex-chat-${lang}`,
      label: CHAT_LABEL[lang],
      words: THREAD_WORDS[lang],
      messages: [
        {
          id: 'e1',
          from: 'event',
          text: w(
            'A MAID escreveu a rodada 1 dos textos · hoje, 02:14',
            'MAID wrote round 1 of the texts · today, 02:14',
            'MAID escribió la ronda 1 de los textos · hoy, 02:14',
            'MAID a écrit la manche 1 des textes · aujourd’hui, 02:14',
            'MAID hat Runde 1 der Texte geschrieben · heute, 02:14',
          )[lang],
        },
        {
          id: 'm1',
          from: 'me',
          who: YOU[lang],
          text: w(
            'Nenhum soa como eu. Comece pela noite em que ele voltou sozinho.',
            'None of them sounds like me. Start with the night it rolled itself back.',
            'Ninguno suena a mí. Empieza por la noche en que volvió solo.',
            'Aucun ne me ressemble. Commence par la nuit où il est revenu tout seul.',
            'Keiner klingt nach mir. Fang mit der Nacht an, in der er sich allein zurücksetzte.',
          )[lang],
        },
        {
          id: 'm2',
          from: 'them',
          who: 'MAID',
          markdown: true,
          text: w(
            'Certo. Vou escrever **dois textos novos** daquela noite, sem a conta da nuvem.',
            'Got it. I will write **two new texts** from that night, without the cloud bill.',
            'Entendido. Escribiré **dos textos nuevos** de esa noche, sin la factura de la nube.',
            'Compris. J’écris **deux nouveaux textes** à partir de cette nuit, sans la facture du cloud.',
            'Verstanden. Ich schreibe **zwei neue Texte** über diese Nacht, ohne die Cloud-Rechnung.',
          )[lang],
        },
        { id: 'm3', from: 'them', who: 'MAID', text: WRITING[lang], writing: true },
        {
          id: 'm4',
          from: 'me',
          who: YOU[lang],
          text: w(
            'E abaixo de 250 palavras.',
            'And keep it under 250 words.',
            'Y por debajo de 250 palabras.',
            'Et sous les 250 mots.',
            'Und unter 250 Wörtern.',
          )[lang],
          failed: w(
            'Não enviada: a conexão caiu.',
            'Not sent: the connection dropped.',
            'No enviado: se cayó la conexión.',
            'Non envoyé : la connexion a coupé.',
            'Nicht gesendet: Die Verbindung ist abgebrochen.',
          )[lang],
        },
      ],
    });
    const composer = await renderHtml(ChatComposer, {
      id: `ex-chat-box-${lang}`,
      label: COMPOSER_LABEL[lang],
      placeholder: WRITE[lang],
      words: COMPOSER_WORDS[lang],
    });
    return { 'chat-thread': demoChat(lang, thread + composer, true) };
  }
  if (slug === 'chatcomposer')
    return {
      'chat-composer': demoChat(
        lang,
        await renderHtml(ChatComposer, {
          id: `ex-composer-${lang}`,
          label: COMPOSER_LABEL[lang],
          placeholder: WRITE[lang],
          words: COMPOSER_WORDS[lang],
        }),
      ),
      'chat-composer-off': await renderHtml(ChatComposer, {
        id: `ex-composer-off-${lang}`,
        label: COMPOSER_LABEL[lang],
        off: {
          reason: w(
            'Você pode escrever de novo quando entrar.',
            'You can write again when you are signed in.',
            'Puedes escribir de nuevo cuando inicies sesión.',
            'Vous pourrez écrire de nouveau une fois connecté.',
            'Du kannst wieder schreiben, sobald du angemeldet bist.',
          )[lang],
          action: {
            text: w('Entrar', 'Sign in', 'Entrar', 'Se connecter', 'Anmelden')[lang],
            href: '#exemplos',
          },
        },
      }),
    };
  if (slug === 'proposalcard') return { 'proposal-thread': demoChat(lang, await proposals(lang)) };
  return undefined;
}
