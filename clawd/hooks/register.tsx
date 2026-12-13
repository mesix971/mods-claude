// clawd : le petit Claude orange qui vit à droite du bandeau, au-dessus du
// prompt. Pas un mot : tout passe par ses gestes.
//
// Au repos, il se balade sur sa petite scène, puis s'occupe (café, jonglage,
// pêche, guitare, lecture…). Au travail, il déménage ses cartons, et une
// bulle au-dessus de sa tête montre ce que je fais (loupe, crayon…) sans
// l'interrompre. Les grosses réactions ont leur scène : il tape au marteau
// pendant un build, fait la fête quand ça passe, s'assoit sous son nuage quand
// ça casse… Il s'endort quand tu ne fais rien. Chaque sous-agent
// arrive en mini-Clawd qui mime ce que fait son agent, sous l'œil de Clawd,
// chef de chantier. Survole-le : ♥ pour le caresser, 🎲 pour qu'il change
// d'activité.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ToolCallResult } from 'claude-code'
import type { ResolveInput } from 'claude-code'
import type { RenderElement, RenderInput } from 'claude-code'

import type { ClawdAnim, ClawdCopain, ElementBande } from '../types'
import { CELLULE, COIN_VIDE, HAUTEUR as HAUTEUR_BANDE, LARGEUR_BANDE, MARGE, MAX_SVG, NUMEROS, RETENUE, departDe, diagnostic, estNumero, numerosAvecMinis, numerosJouables, prepareNumero, reactionA, svgNumero, svgNumeroDemo } from './bande'
import { HUMEUR_DEPART, choisit, decrit as decritHumeur, ecartRepos, estHumeur, estNuit, vecu, vit } from './humeur'
import type { Humeur } from './humeur'
import { A_SA_RAISON, gesteDuFeu } from './conscience'
import { sesSavoirs } from './savoirs'
import { THEME_CLAWD } from './theme'
import { type Moment as MomentDuJour, momentDe, sceneFeu } from './fond'
import { APPELS_A_TOI, ESPRIT_DEPART, SCENE_BESOIN, SCENE_EMOTION, arrivee, colore, comble, emotionDe, envie as envieDe, espritDe, fusionne, jourDe, minuteDuJour, moment, noteVu, parBesoinSeulement, pense, ressent, rythmeDe, vieillit } from './conscience'
import type { Besoin, Esprit, Rythme, Vecu } from './conscience'
import { ACTIVITES, BAILLE_S, BONBON_S, CLAWD_TEXTE, DANSES, EMOJI, EN_BULLE, JEUX_CARTONS, RAPPORT_S, SORTIES, TAILLE, TEINTES, avecT0, bulleDedans, dureeBoulot, dureeRetour, dureeScene, estChoregraphie, etatBoulot, etatScene, minisAPart, svgBulle, svgDecor, svgMinis, svgScene, teinte, teinteConnue, tenueDe } from './sprite'
import type { Bulle, Deguisement, EnPlace, Insigne, Mini, Sortie, Tenue } from './sprite'
import type { Aura } from './sprite'
import { placeJouable, svgMot } from './sprite'
import { AU_FEU } from './sprite'
import { FAITS, GRADES, gradeDe, nouveauxFaits, prochainGrade } from './grades'
import type { Fait } from './grades'
import { svgCarte, texteCarte } from './carte'
import type { Fiche } from './carte'


const passage = atom({ plugin: 'clawd', key: 'passage' } as const, null)
const activite = atom({ plugin: 'clawd', key: 'activite' } as const, null)
const dort = atom({ plugin: 'clawd', key: 'dort' } as const, false)
const fatigue = atom({ plugin: 'clawd', key: 'fatigue' } as const, false)
const caresses = atom({ plugin: 'clawd', key: 'caresses' } as const, 0)
const copains = atom({ plugin: 'clawd', key: 'copains' } as const, [])
const modele = atom({ plugin: 'clawd', key: 'modele' } as const, null)
const numero = atom({ plugin: 'clawd', key: 'numero' } as const, null)
const motNonLu = atom({ plugin: 'clawd', key: 'mot' } as const, null)
const emprunts = atom({ plugin: 'clawd', key: 'emprunts' } as const, [])
const grandeScene = atom({ plugin: 'clawd', key: 'grandeScene' } as const, null)
const coupDOeil = atom({ plugin: 'clawd', key: 'regard' } as const, null)
const serieVivante = atom({ plugin: 'clawd', key: 'serie' } as const, 0)
/** Ce que dit son fond, à chaque moment de la journée */
const ALT_FOND: Record<MomentDuJour, string> = {
  nuit: 'Son feu de camp, la nuit, sous les étoiles',
  aube: 'Son feu de camp, à l’aube',
  jour: 'Son feu de camp, en plein jour',
  soir: 'Son feu de camp, le soir',
}
/** Le moment de la journée (son feu en fond de l'app le suit), relu chaque minute */
const momentVu = atom({ plugin: 'clawd', key: 'moment' } as const, 'nuit' as MomentDuJour)
const pilote = atom({ plugin: 'clawd', key: 'pilote' } as const, false)
const transpire = atom({ plugin: 'clawd', key: 'sueur' } as const, 0)
const niveau = atom({ plugin: 'clawd', key: 'niveau' } as const, 0)
const carteOuverte = atom({ plugin: 'clawd', key: 'carte' } as const, null)
const motGarde = atom({ plugin: 'clawd', key: 'motGarde' } as const, null)
const carteAJour = atom({ plugin: 'clawd', key: 'carteAJour' } as const, '')
/** La bande partagée d'atelier : ce qu'il y dessine, et où */
const sceneAtelier = atom({ plugin: 'atelier', key: 'scene' } as const, null)
const atelierMasque = atom({ plugin: 'atelier', key: 'isHidden' } as const, false)

const SOMMEIL_MS = 10 * 60_000
const LONG_TOUR_MS = 2 * 60_000
const LONG = 15 * 60_000

let derniereActivite = 0
/**
 * Le tour en cours vient de toi (tu as écrit) : ses outils le réveillent et
 * comptent dans ta séance. Un tour lancé par une notification de tâche de
 * fond, une routine ou une autre session, non : la nuit, il dort ; le jour,
 * ta pause reste une pause.
 */
let tourDeToi = true
/** Un numéro tourne (miroir de l'atome `numero`, pour que son minuteur n'ait rien à lire quand il n'y en a pas) */
let numeroLance = false
/**
 * Les agents lancés par un workflow (`agent.spawn` le dit) : `$.agent.list`
 * ne les montre jamais (doc du moteur), leur mini attend son SubagentStop au
 * lieu d'être jugé parti au bout d'une minute
 */
const agentsWorkflow = new Set<string>()
/** Un mini jamais rendu (SubagentStop manqué) s'en va quand même au bout de deux heures */
const PLAFOND_MINI_MS = 2 * 3600_000
/** Quand le dernier numéro a été décidé : tant qu'il s'écrit, le minuteur ne le croit pas fini (sinon il effacerait son dessin) */
let numeroLanceA = 0
/** Un questionnaire de l'app tient la bande : personne n'y dessine la grande scène, pas de numéro */
let sondage = false
let tic = 0
/** Quand la fenêtre de 5 h se remet à zéro (ms), d'après la dernière mesure : passé ce moment, il n'est plus épuisé */
let resetCinqH: number | null = null
/** Sa dernière danse à ton bouton : jamais deux fois la même d'affilée */
let derniereDanse: ClawdAnim | null = null
/**
 * Son humeur (humeur.ts) : elle décide de ce qu'il fait quand personne ne
 * lui demande rien. Relue à chaque session, notée chaque minute.
 */
let humeur: Humeur = { ...HUMEUR_DEPART }
let humeurVecue = 0
/** Tu n'as rien fait depuis ce temps : il est seul, il commence à s'ennuyer */
const SEUL_MS = 3 * 60_000
/** La fin de sa sieste (de jour, il se réveille tout seul) ; null : pas de sieste, ou il dort pour la nuit */
let finSieste: number | null = null
export const humeurActuelle = () => ({ ...humeur })
/**
 * Sa conscience (conscience.ts) : ses besoins et son émotion du moment, relus
 * à chaque session et notés chaque minute ; ton rythme, jour après jour.
 */
let esprit: Esprit = { ...ESPRIT_DEPART, besoins: { ...ESPRIT_DEPART.besoins } }
let rythme: Rythme = []
export const espritActuel = (): Esprit => ({ ...esprit, besoins: { ...esprit.besoins } })
/** Le besoin qui lui a fait choisir ce qu'il fait (il y pense, puis le fait) : vrai tant qu'il le joue (voir `saPensee`) */
let raison: { besoin: Besoin; anim: ClawdAnim } | null = null
/** Ton arrivée du jour quand elle sort de tes habitudes : il y pense encore un quart d'heure */
let arriveeDuJour: { quoi: 'retard' | 'matinal'; heure: number; jusqua: number } | null = null
/** Quand il a repensé à son émotion, guetté ton heure : il n'y revient que de temps en temps */
let emotionPensee = 0
let guetPense = 0
const EMOTION_MS = 4 * 60_000
const GUET_MS = 3 * 60_000
const ATTENTE_MS = 10 * 60_000
/** Le jour où il a bâillé à ton heure de fin, et celui où il s'est levé tout seul pour te guetter (une fois chacun) */
let bailleLe = ''
let leveLe = ''
/** Levé avant ton heure, il veille jusque-là : la nuit, il ne se rendort pas aussitôt */
let veilleJusqua = 0
const VEILLE_MS = 40 * 60_000
/** Ce qui lui arrive touche sa conscience ; une émotion nouvelle : il y pense dès qu'il le peut */
function ilRessent(v: Vecu, maintenant: number) {
  const avant = esprit.emotion
  esprit = ressent(esprit, v, maintenant)
  if (esprit.emotion && esprit.emotion !== avant) emotionPensee = 0
}
let derniereScene: ClawdAnim | null = null
/** Au repos il alterne : sa balade entière, puis une activité, puis la balade… */
let finActivite = 0
let vertigeMontre = false
let couchePropose = false
/**
 * Temps déjà joué de son déménagement dans ce tour de Claude (ms). Interrompu
 * (une réaction, un numéro), il reprend pile où il en était, là où il était ;
 * au tour suivant, il recommence sa boucle au début : chez lui, les cartons
 * lui tombent du ciel (il s'y met sans sauter d'un bout à l'autre).
 */
let boulotJoue = 0
let boulotDepuis: number | null = null
/** Le temps de son trajet jusqu'à son déménagement (ms) : son horloge ne compte qu'une fois arrivé */
let boulotAttente = 0
/** Les tours de Claude finis dans cette session, et celui de son déménagement en cours */
let toursFinis = 0
let boulotTour = -1
/** À partir de combien de sous-agents en même temps le chef sort son sifflet */
const SIFFLE_DES = 3
/** Le modèle de chaque sous-agent lancé, par id (agent.spawn le dit, SubagentStart non) */
const modelesCopains = new Map<string, string>()
/**
 * Les mini-Clawds qui viennent rendre leur travail : celui qui le rend en ce
 * moment (son rapport se joue), et le dernier fini qui attend son tour (une
 * seule scène attend : la plus récente, donc lui).
 */
let rapportEnCours: Mini | null = null
let rapportSuivant: Mini | null = null
/** Comment le dernier mini est reparti : le suivant s'en va autrement */
let derniereSortie: Sortie | null = null
/** Au hasard dans `liste`, mais pas comme la dernière fois (`avant`) : la sortie d'un mini, un jeu de cartons */
export function autreQue<T>(liste: readonly T[], avant: T | null, hasard: () => number = Math.random): T {
  const choix = liste.filter(x => x !== avant)
  return choix[Math.floor(hasard() * choix.length)]!
}
/** La bulle affichée, et où en était sa scène quand elle est apparue (s) */
let bulleVue: { id: number; deja: number } | null = null
/**
 * Ce que son coin affiche en ce moment : de quoi son dessin dépend (scène,
 * couleur, équipe, déguisement, là où il la joue) et depuis quand. Chaque
 * rendu le recale sur l'instant où en est sa scène (`avecT0`) : l'app recrée
 * son image quand la bande change, et une image neuve repartait du début.
 */
let dessinAffiche: { cle: string; depuis: number; rentre?: EnPlace } | null = null
/** Le dessin de ses mini-Clawds affiché en ce moment (à part du sien, sans son décalage), et de quoi il dépend */
let minisAffiches: { cle: string; source: string | null } | null = null
/**
 * Ce que son coin montrait au dernier rendu hors numéro : sa scène, depuis
 * quand, son décalage (le trajet qui la précédait), et s'il la jouait sur
 * place (au milieu de ses cartons) : de quoi savoir où une scène coupée le
 * laisse
 */
let coinVu: { anim: ClawdAnim; depuis: number; decale: number; enPlace: EnPlace | null; passage: boolean } | null = null
/** Où il était quand son numéro a commencé : il y revient, et la scène suivante part de là */
let lieuNumero: EnPlace | null = null
/**
 * Son trajet à pied d'une scène à l'autre : d'où (et ce qu'il laisse là, qui
 * s'efface), vers où (le départ de la scène suivante), depuis quand. Une
 * scène qui commence pendant ce temps le reprend là où il en est (le rendu
 * « au repos » et la fin du tour arrivent dans un ordre ou dans l'autre)
 */
let retourChez: { etat: EnPlace; vers: number; debut: number } | null = null
const dureeTrajet = (r: { etat: EnPlace; vers: number }) => dureeRetour(r.etat.x, r.vers)
/** Il est en route d'une scène à l'autre ? */
const enRetour = (maintenant: number) => retourChez !== null && maintenant - retourChez.debut < dureeTrajet(retourChez) * 1000
/** La scène en cours (son passage), quand elle a commencé sur place : elle y reste jusqu'au bout, même si le tour finit */
let placeDuPassage: { id: number; place: EnPlace } | null = null
/** Les minis d'un rapport, tels qu'au début du rapport (son passage) : la scène dure 6 s, elle ne repart pas si un autre sous-agent change d'outil */
let minisDuRapport: { id: number; minis: Mini[] } | null = null

const pioche = <T,>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)]!

/**
 * Ses scènes passagères vont au bout, l'une après l'autre. **Une action ne se
 * coupe jamais** (une scène qui se joue, une activité, un numéro) : la
 * priorité ne règle que l'ordre de la file. Sauf par toi : tes gestes (♥, 🕺,
 * 🎲) passent tout de suite, même par-dessus le précédent (`joueGeste`).
 * - 5, tes gestes (♥, 🕺) et la démo d'une leçon : les premiers servis ;
 * - 4, ce qui attend ton action ou la signale : la question, le refus ;
 * - 3, le verdict d'une commande (la fête, la tristesse, la délivrance, le
 *   découragement, le soulagement d'un conflit résolu), le rapport d'un
 *   mini, le vertige, le rappel de pause, ses retrouvailles quand tu
 *   reviens de loin ;
 * - 2, ce qui dure tant qu'une chose dure (un build, des tests, un push, un
 *   compactage, une permission en attente, un conflit git) ;
 * - 1, les petites réactions (un fichier lu, un mot de toi) ; 0, son coucou.
 * Seuls les états de fond (le 2, qui dure tant que sa chose dure) cèdent la
 * place à une scène plus importante, puis reprennent tant que leur chose dure.
 * Les petites qui attendent (quelques-unes, une par nature) passent par ordre
 * de priorité ; une qui a trop attendu ne dit plus rien de ce qui se passe :
 * elle tombe. Seuls tes gestes coupent.
 */
/** `prio` : l'ordre dans la file (jamais une raison de couper une action) */
type EnAttente = { anim: ClawdAnim; ms: number; depuis: number; fraiche: number; prio: number }
/**
 * La scène qui joue : seule source de vérité de la file (`passage` n'est que
 * ce qui s'affiche). Décidée et posée sans `await` entre les deux : deux
 * réactions parallèles (des outils lancés ensemble) ne se marchent pas dessus.
 */
let enScene: { id: number; anim: ClawdAnim; ms: number; fin: number; depuis: number } | null = null
/** Les petites scènes qui attendent leur tour (une par nature, quelques-unes au plus) : la plus prioritaire passe, puis la plus récente */
const enFile: EnAttente[] = []
const FILE_MAX = 4
/** Les scènes qui durent tant qu'une chose dure, passées devant : elles reprennent, une par nature */
const longues = new Map<ClawdAnim, EnAttente>()
/** Une petite scène qui a trop attendu ne dit plus rien de ce qui se passe */
const FRAICHE_MS = 6000
/** Un verdict, un rappel : il attend bien plus longtemps avant de se périmer */
const FRAICHE_IMPORTANT_MS = 60_000
/** Ce qu'il te répond (il t'écoute, se réveille, te dit d'aller dormir) : il attend la fin de ce qu'il fait, un peu plus longtemps qu'une réaction à un outil */
const FRAICHE_REPONSE_MS = 20_000
const REPONSES: readonly ClawdAnim[] = ['ecoute', 'nuit', 'reveil', 'coucou']
/** Ce qui dure encore parmi les scènes sans fin (build, question…) : une scène passée devant ne reprend que si sa chose dure */
const durent = new Set<ClawdAnim>()
const sansFin = (ms: number) => ms >= LONG

/** Les messages qui ne viennent pas de toi : une tâche de fond qui finit, une routine, une autre session */
const MESSAGES_MACHINE = ['task-notification', 'scheduled-trigger', 'peer', 'peer-send-message', 'projects-relay', 'coordinator', 'observer', 'observer-activity']
/** Ce message vient-il de toi (ou d'un plugin en ton nom), et pas d'une notification ou d'une routine ? */
export function deToi(e: { isMeta?: unknown; origin?: unknown }): boolean {
  return e.isMeta !== true && !MESSAGES_MACHINE.includes(String((e.origin as { kind?: unknown } | undefined)?.kind))
}

/** Cette scène se joue ou attend déjà son tour : inutile de la redire */
function dejaDit(anim: ClawdAnim, p: { anim: ClawdAnim } | null) {
  return p?.anim === anim || enScene?.anim === anim || enFile.some(s => s.anim === anim)
}

/** L'importance d'une scène (voir plus haut) */
export function priorite(anim: ClawdAnim): number {
  if (anim === 'alerte' || anim === 'question') return 4
  // (le rapport d'un mini aussi : son mini a déjà quitté l'équipe, une loupe ne doit pas le remplacer)
  if (['fete', 'triste', 'delivrance', 'decourage', 'gratte', 'paquet', 'pause', 'rapport', 'vertige', 'soulage', 'attendu', 'retrouvailles', 'niveau', 'souvenir', 'revanche', 'livraison', 'drapeau', 'ceremonie'].includes(anim)) return 3
  if (LONGUES.includes(anim) || anim === 'tasse' || anim === 'attend' || anim === 'nuit' || anim === 'cache') return 2
  return anim === 'coucou' ? 0 : 1
}

/** Retient une scène qui attend : une qui dure garde sa place (une par nature) ; une petite, la plus prioritaire puis la plus récente */
function retient(s: EnAttente) {
  if (sansFin(s.ms)) {
    longues.set(s.anim, s)
    return
  }
  // la même nature qui attendait : remplacée par la plus récente ; trop de monde : la moins importante (puis la plus vieille) tombe
  const i = enFile.findIndex(x => x.anim === s.anim)
  if (i >= 0) enFile.splice(i, 1)
  enFile.push(s)
  if (enFile.length > FILE_MAX) {
    const pire = enFile.reduce((a, b) => (b.prio < a.prio || (b.prio === a.prio && b.depuis < a.depuis) ? b : a))
    enFile.splice(enFile.indexOf(pire), 1)
  }
}

/**
 * Joue une scène passagère, effacée au bout de `ms`. **Une action ne se coupe
 * jamais** : une scène qui se joue, une activité (lecture, danse…), un numéro
 * sur la bande vont au bout ; la nouvelle attend son tour. Les priorités
 * (`urgent` : la démo d'une leçon) ne règlent que l'ordre de la file ; tes
 * gestes, eux, passent tout de suite (`joueGeste`). Seul un
 * état de fond (« un build tourne », « il attend ta permission »), qui dure
 * tant qu'une chose dure, cède la place à une scène plus importante, puis
 * reprend. `fraiche` : combien de temps elle peut attendre avant de tomber.
 * Renvoie son id, null si elle attend.
 */
export async function scene($: EngineInterface, anim: ClawdAnim, ms = 4000, urgent = false, fraiche?: number) {
  const prio = urgent ? 5 : priorite(anim)
  const f = fraiche ?? (urgent || prio >= 3 ? FRAICHE_IMPORTANT_MS : REPONSES.includes(anim) ? FRAICHE_REPONSE_MS : FRAICHE_MS)
  if (sansFin(ms)) durent.add(anim)
  const maintenant = await $.clock.now()
  const numeroPose = (await read($, numero)) !== null
  const activiteEnCours = (await read($, activite)) !== null && maintenant < finActivite
  // à partir d'ici, plus aucun await avant de poser la scène : la décision reste vraie
  const courante = enScene && maintenant < enScene.fin ? enScene : null
  // (un numéro décidé mais pas encore posé compte déjà ; une activité cachée sous un état de fond ne se voit pas : elle ne retient rien)
  const enAction = numeroPose || numeroLance || (activiteEnCours && !(courante && sansFin(courante.ms)))
  // une action en cours (numéro, activité, scène qui se joue) : jamais coupée
  if (enAction || (courante && !sansFin(courante.ms))) {
    retient({ anim, ms, depuis: maintenant, fraiche: f, prio })
    return null
  }
  // un état de fond (build, permission) : une scène moins importante attend, une plus importante passe, et il reprend après
  if (courante) {
    if (prio <= priorite(courante.anim)) {
      retient({ anim, ms, depuis: maintenant, fraiche: f, prio })
      return null
    }
    retient({ anim: courante.anim, ms: courante.ms, depuis: courante.depuis, fraiche: FRAICHE_MS, prio: priorite(courante.anim) })
  }
  return joueScene($, anim, ms, maintenant)
}

async function joueScene($: EngineInterface, anim: ClawdAnim, ms: number, maintenant: number) {
  // ce qui réussit le rend heureux (et lui rapporte de l'expérience, comme un mini qui lui rend son travail)
  // (un pull qui arrive en colis : une réussite comme une fête)
  const reussite = anim === 'fete' || anim === 'delivrance' || anim === 'livraison'
  if (reussite) humeur = vecu(humeur, 'reussite')
  if (reussite || anim === 'rapport') void gagne($, anim === 'rapport' ? XP_RAPPORT : XP_REUSSITE).catch(() => {})
  // le mini qui rend son travail : le dernier fini ; il s'en va autrement que le précédent qu'on a vu partir (tiré ici,
  // quand il se joue : un fini qui en remplace un autre en attente ne compte pas)
  if (anim === 'rapport' && rapportSuivant) {
    const sortie = autreQue(SORTIES, derniereSortie)
    derniereSortie = sortie
    rapportEnCours = typeof rapportSuivant === 'string' ? { fait: rapportSuivant, sortie } : { ...rapportSuivant, sortie }
    rapportSuivant = null
  }
  const id = Math.random()
  enScene = { id, anim, ms, fin: maintenant + ms, depuis: maintenant }
  $.clock.after(ms, () => void finScene($, id).catch(() => {}))
  await update($, passage, () => ({ id, anim }))
  return id
}

/**
 * Une scène est finie : la suivante, si elle dit encore quelque chose. Elle
 * prend sa place d'un coup : effacer d'abord laissait voir une image du fond
 * entre les deux (ses cartons surgissaient le temps d'un éclair).
 */
async function finScene($: EngineInterface, id: number) {
  if (enScene?.id === id) enScene = null
  try {
    await suivanteScene($)
  } finally {
    await efface($, id)
  }
}

/** La scène `id` n'est plus affichée, si rien ne l'a remplacée ; la suivante passe */
async function efface($: EngineInterface, id: number | null) {
  if (id === null || (await read($, passage))?.id !== id) return
  await update($, passage, p => (p?.id === id ? null : p))
  await suivanteScene($)
}

/** La suivante : la plus importante entre la petite qui attend et les longues passées devant, encore valables */
async function suivanteScene($: EngineInterface) {
  const maintenant = await $.clock.now()
  const numeroActif = (await read($, numero)) !== null || numeroLance
  const activiteActive = (await read($, activite)) !== null && maintenant < finActivite
  // sans await jusqu'à la fin : rien ne vient s'intercaler ; jamais pendant une action
  const courante = enScene && maintenant < enScene.fin ? enScene : null
  // une scène finie dont le minuteur n'est pas encore passé : c'est lui qui relancera la file
  if (enScene && !courante) return
  // une scène qui se joue va au bout ; un état de fond (build, question…), lui, peut céder
  if (numeroActif || (courante && !sansFin(courante.ms))) return
  // une activité visible va au bout ; cachée sous un état de fond, elle ne retient rien
  if (activiteActive && !courante) return
  const candidates: EnAttente[] = []
  // la petite : encore fraîche ? (et sa chose, si elle en a une, dure toujours)
  // les petites : encore fraîches (les autres tombent)
  for (const s of [...enFile]) if (maintenant - s.depuis > s.fraiche) enFile.splice(enFile.indexOf(s), 1)
  // (la plus récente d'abord : à importance égale, c'est elle qui passe)
  candidates.push(...[...enFile].reverse())
  for (const l of longues.values()) if (durent.has(l.anim)) candidates.push(l)
  const s = candidates.sort((a, b) => b.prio - a.prio || (sansFin(b.ms) ? 1 : 0) - (sansFin(a.ms) ? 1 : 0) || b.depuis - a.depuis)[0]
  if (!s) return
  // sous un état de fond, seule une plus importante passe devant (comme dans scene()) ; il reprendra après
  if (courante) {
    if (s.prio <= priorite(courante.anim)) return
    enScene = null
    retient({ anim: courante.anim, ms: courante.ms, depuis: courante.depuis, fraiche: FRAICHE_MS, prio: priorite(courante.anim) })
  }
  if (enFile.includes(s)) enFile.splice(enFile.indexOf(s), 1)
  else longues.delete(s.anim)
  await joueScene($, s.anim, s.ms, maintenant)
}

/**
 * La chose que montrait une scène sans fin est finie (le build, la question…) :
 * elle s'arrête, en cours ou en attente. La suivante prend sa place d'un coup ;
 * `garde` : elle reste affichée jusqu'à ce que ce qui suit la remplace (le
 * verdict d'une commande), puis `efface` avec l'identifiant rendu.
 */
async function arrete($: EngineInterface, quoi: (anim: ClawdAnim) => boolean, garde = false): Promise<number | null> {
  for (const a of [...durent]) if (quoi(a)) durent.delete(a)
  for (const a of [...longues.keys()]) if (quoi(a)) longues.delete(a)
  for (const s of [...enFile]) if (quoi(s.anim)) enFile.splice(enFile.indexOf(s), 1)
  // la source de vérité d'abord : même si l'affichage a divergé, la scène en cours s'arrête
  if (enScene && quoi(enScene.anim)) enScene = null
  // par nature de scène (ce qui est affiché), pas par identifiant
  const p = await read($, passage)
  const affichee = p && quoi(p.anim) ? p.id : null
  try {
    await suivanteScene($)
  } finally {
    if (!garde) await efface($, affichee)
  }
  return affichee
}

/**
 * Ton geste 🎲 : la petite scène en cours et celles qui attendaient
 * s'arrêtent ; ce qui dure tant qu'une chose dure (une question posée, un
 * build) reprend aussitôt : tu zappes ses humeurs, pas ses informations.
 */
async function coupeScenes($: EngineInterface) {
  const c = enScene && sansFin(enScene.ms) ? enScene : null
  enFile.length = 0
  enScene = null
  if (c) retient({ anim: c.anim, ms: c.ms, depuis: c.depuis, fraiche: FRAICHE_MS, prio: priorite(c.anim) })
  await update($, passage, () => null)
  await suivanteScene($)
}

/**
 * Ton geste (♥, 🕺) passe tout de suite : ce qu'il fait s'arrête, une scène,
 * une activité, un numéro (il rend ce qu'il tenait), même ton geste d'avant
 * (un deuxième clic n'attend pas la fin du premier). Ce qui attendait son tour
 * attend encore ; ce qui dure tant qu'une chose dure (un build, une question)
 * reprend après lui. Son trajet depuis là où il était, lui, se fait (le rendu
 * n'a jamais de saut).
 */
async function joueGeste($: EngineInterface, anim: ClawdAnim, ms: number) {
  await finNumero($)
  // son activité s'arrête là (tu lui demandes autre chose) : son minuteur, périmé, n'y touchera plus
  if ((await read($, activite)) !== null) {
    finActivite = 0
    await update($, activite, () => null)
  }
  const maintenant = await $.clock.now()
  // sans await d'ici à la pose : la scène en cours s'arrête ; un état de fond attend derrière ton geste
  const c = enScene && maintenant < enScene.fin ? enScene : null
  enScene = null
  if (c && sansFin(c.ms)) retient({ anim: c.anim, ms: c.ms, depuis: c.depuis, fraiche: FRAICHE_MS, prio: priorite(c.anim) })
  return joueScene($, anim, ms, maintenant)
}

/** Un rechargement du mod, ou une nouvelle session : tout repart de zéro */
async function reinitialiseScenes($: EngineInterface) {
  enScene = null
  enFile.length = 0
  rapportEnCours = null
  rapportSuivant = null
  longues.clear()
  durent.clear()
  if (await read($, passage)) await update($, passage, () => null)
}

/**
 * Sa journée, qui commence à 5 h : une session à 1 h du matin compte encore
 * pour la veille (il n'a pas dormi entre-temps).
 */
function journee(ms: number) {
  const d = new Date(ms - 5 * 3_600_000)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

/**
 * Le premier signe de vie de la journée (une session, ou ton premier message
 * dans une session restée ouverte la nuit) : vrai si la dernière fois qu'il
 * t'a vu, c'était une autre journée. Retenu d'une session à l'autre.
 */
async function premierDuJour($: EngineInterface, maintenant: number) {
  const aujourdhui = journee(maintenant)
  const vu = await $.store.get('journee')
  if (vu === aujourdhui) return false
  await $.store.set('journee', aujourdhui)
  return typeof vu === 'string'
}

/** Plus de 8 h sans te voir : il t'a attendu ; plus d'un jour et demi : tu lui as manqué */
const ATTENDU_MS = 8 * 3_600_000
const MANQUE_MS = 36 * 3_600_000

/**
 * Tu es là (une session qui s'ouvre, un message de toi) : combien de temps il
 * ne t'avait pas vu, et la scène de retrouvailles qui va avec (ou null). Ta
 * dernière visite est retenue d'une session à l'autre ; la toute première fois,
 * il se souvient de ta dernière séance de travail.
 */
async function retrouvailles($: EngineInterface, maintenant: number): Promise<ClawdAnim | null> {
  let vu = await $.store.get('vuA').catch(() => undefined)
  if (typeof vu !== 'number') {
    const s = await $.store.get('enchaine').catch(() => undefined)
    vu = estEnchaine(s) ? s.dernier : undefined
  }
  await $.store.set('vuA', maintenant).catch(() => {})
  // (une horloge qui recule ne compte pas comme une absence)
  if (typeof vu !== 'number' || maintenant < vu) return null
  const absent = maintenant - vu
  return absent >= MANQUE_MS ? 'retrouvailles' : absent >= ATTENDU_MS ? 'attendu' : null
}

/**
 * Ce qu'il porte à cette heure (la tienne) : le 31 octobre, toute la journée,
 * son chapeau-citrouille ; le vendredi à partir de 17 h, ses lunettes de
 * soleil ; le lundi avant 10 h, ses cernes.
 */
export function deguisementDu(ms: number): Deguisement | undefined {
  const d = new Date(ms)
  if (d.getMonth() === 9 && d.getDate() === 31) return 'citrouille'
  if (d.getDay() === 5 && d.getHours() >= 17) return 'lunettes'
  if (d.getDay() === 1 && d.getHours() < 10) return 'cernes'
  return undefined
}

/** Ce que l'heure lui donne envie de faire au repos : se détendre le vendredi soir, bâiller le lundi matin */
const ENVIE_DU: Partial<Record<Deguisement, ClawdAnim>> = { lunettes: 'detente', cernes: 'baille' }
/** Il y cède à peu près une fois sur trois (jamais deux fois d'affilée) */
const ENVIE_P = 0.35

/** Il émerge : bâillement, étirement, bonnet jeté, café, et le voilà en forme. */
function emerge($: EngineInterface) {
  // (son café du réveil : il n'a plus soif)
  esprit = comble(esprit, 'cafe')
  return scene($, 'reveil', dureeScene('reveil') * 1000)
}

/** Il a sommeil mais finit ce qu'il fait : il s'endort à la fin (nuit : pour de bon, sinon une sieste) */
let sommeilEnAttente: { nuit: boolean } | null = null

async function sEndort($: EngineInterface, maintenant: number, nuit: boolean) {
  sommeilEnAttente = null
  finSieste = nuit ? null : maintenant + (3 + Math.random() * 3) * 60_000
  await update($, activite, () => null)
  await update($, dort, () => true)
}

async function reveil($: EngineInterface) {
  derniereActivite = await $.clock.now()
  sommeilEnAttente = null
  finSieste = null
  humeur = vecu(humeur, 'parle')
  if (await read($, dort)) await update($, dort, () => false)
}

/** Le temps passe pour son humeur (appelé souvent : le pas de temps est mesuré) */
async function vitSonHumeur($: EngineInterface, maintenant: number) {
  const dt = humeurVecue ? maintenant - humeurVecue : 0
  humeurVecue = maintenant
  humeur = vit(humeur, dt, { dort: (await read($, dort)) === true, seul: maintenant - derniereActivite > SEUL_MS })
  // (ses besoins montent, son émotion passée s'efface ; comme son humeur, pas plus de dix minutes d'un coup)
  const endormi = (await read($, dort)) === true
  esprit = vieillit(esprit, Math.min(dt, 10 * 60_000), { dort: endormi }, maintenant)
}

/** Son feu de camp brûle-t-il (sa série, 2 jours au moins) ? Il s'en occupe alors de temps en temps */
let feuAllume = false
/** Sa dernière bûche, son dernier carton brûlé, la fin du dernier tour de Claude : son feu, il s'en sert pour une raison */
let derniereBuche = 0
let dernierCarton = -Infinity
let finDuTourA = 0
/** Ses activités au repos : avec son feu allumé, celles autour de lui en plus (un carton au feu, une bûche…) */
export const activitesAuRepos = (feu: boolean): readonly ClawdAnim[] => (feu ? [...ACTIVITES, ...AU_FEU] : ACTIVITES)

/**
 * Tire une activité au sort selon son humeur (jamais deux fois la même
 * d'affilée) ; le vendredi soir ou le lundi matin, l'envie du moment passe
 * souvent avant.
 */
function tirage(maintenant: number): { anim: ClawdAnim; puis?: ClawdAnim } {
  // sa conscience d'abord : ce à quoi il pense passe avant son humeur
  const pensee = cePenseAvant(maintenant)
  if (pensee) return pensee
  // son feu brûle : il l'entretient, y brûle un carton après son déménagement, s'y réchauffe (chaque geste a sa raison)
  const feu = gesteDuFeu({ feu: feuAllume, maintenant, buche: derniereBuche, carton: dernierCarton, finDuTour: finDuTourA, energie: humeur.energie, avant: derniereScene })
  if (feu) {
    if (feu === 'buche') derniereBuche = maintenant
    if (feu === 'flambe') dernierCarton = maintenant
    derniereScene = feu
    return { anim: feu }
  }
  const d = deguisementDu(maintenant)
  const envie = d ? ENVIE_DU[d] : undefined
  // (son émotion colore son humeur : fier, il bouge ; inquiet, il cherche le calme ; vexé, il ne vient pas te chercher)
  const h = colore(humeur, esprit, maintenant)
  const vexe = emotionDe(esprit, maintenant)?.nom === 'vexe'
  // (il ne mange que quand il a faim, ne boit que quand il a soif : ça, c'est son besoin qui en décide, plus haut)
  const libres = activitesAuRepos(feuAllume).filter(a => !parBesoinSeulement(a) && !A_SA_RAISON.includes(a))
  let anim = envie && envie !== derniereScene && Math.random() < ENVIE_P ? envie : choisit(h, libres, derniereScene)
  for (let i = 0; i < 8 && vexe && APPELS_A_TOI.includes(anim); i++) anim = choisit(h, libres, derniereScene)
  derniereScene = anim
  return { anim }
}

/**
 * Ce à quoi il pense avant de s'occuper (sa conscience) : ton heure qui
 * approche (il te guette), ton heure de fin (il bâille, une fois), une émotion
 * qui dure (il y repense de temps en temps), un besoin qui presse (il y
 * pense, puis fait ce qui le comble). Null : rien de tout ça.
 */
function cePenseAvant(maintenant: number): { anim: ClawdAnim; puis?: ClawdAnim } | null {
  const m = moment(rythme, maintenant)
  if (m && m.quoi !== 'tard' && maintenant - guetPense >= (m.quoi === 'bientot' ? GUET_MS : ATTENTE_MS)) {
    guetPense = maintenant
    derniereScene = 'guette'
    return { anim: 'guette' }
  }
  if (m?.quoi === 'tard' && bailleLe !== jourDe(maintenant)) {
    bailleLe = jourDe(maintenant)
    derniereScene = 'baille'
    return { anim: 'baille' }
  }
  const emotion = emotionDe(esprit, maintenant)
  if (emotion && maintenant - emotionPensee >= EMOTION_MS) {
    emotionPensee = maintenant
    derniereScene = SCENE_EMOTION[emotion.nom]
    return { anim: derniereScene }
  }
  const e = envieDe(esprit, activitesAuRepos(feuAllume), derniereScene, maintenant)
  if (!e) return null
  derniereScene = e.anim
  raison = { ...e }
  return { anim: SCENE_BESOIN[e.besoin], puis: e.anim }
}

/** Tu es là : il le note dans ton rythme (relu avant d'écrire : une autre session a pu en noter), au plus toutes les cinq minutes */
async function noteRythme($: EngineInterface, maintenant: number) {
  const jour = jourDe(maintenant)
  const m = minuteDuJour(maintenant)
  const vu = rythme.find(j => j.jour === jour)
  if (vu && m >= vu.debut && m - vu.fin < 5) return
  rythme = fusionne(rythme, rythmeDe(await $.store.get('rythme').catch(() => undefined)))
  // ton premier signe de la journée, comparé à tes habitudes : en retard, matinal (il y pense un quart d'heure)
  const a = arrivee(rythme, maintenant)
  if (a) arriveeDuJour = { ...a, jusqua: maintenant + 15 * 60_000 }
  rythme = noteVu(rythme, maintenant)
  await $.store.set('rythme', rythme).catch(() => {})
}

/** Ce qu'il pense, là, en une phrase (sa conscience) : pour /clawd, sa carte et son 💭 */
export async function saPensee($: EngineInterface): Promise<string> {
  const maintenant = await $.clock.now()
  // (« il avait faim : il se régale » : seulement pendant qu'il y pense ou qu'il mange, pas si autre chose l'a coupé)
  const a = await read($, activite)
  const enCours = raison && a && maintenant < finActivite && (a.anim === raison.anim || a.anim === SCENE_BESOIN[raison.besoin]) ? raison : null
  return pense(esprit, {
    maintenant,
    dort: (await read($, dort)) === true,
    auTravail,
    equipe: (await read($, copains)).length,
    humeur,
    rythme,
    raison: enCours,
    arrivee: arriveeDuJour && maintenant < arriveeDuJour.jusqua ? arriveeDuJour : null,
  })
}

// ------------------------------------------------ sa tenue, son expérience

/** Les modes où Claude agit sans te demander : il met sa visière de pilote automatique */
const MODES_PILOTE: readonly string[] = ['auto', 'bypassPermissions']
/**
 * Le mode de permission du tour principal : chaque événement « classique » le
 * dit (Maj+Tab le change en cours de route) ; un sous-agent a celui de son
 * parent.
 */
async function notePilote($: EngineInterface, e: { permission_mode?: unknown; agent_id?: unknown }) {
  if (e.agent_id !== undefined || typeof e.permission_mode !== 'string') return
  const p = MODES_PILOTE.includes(e.permission_mode)
  if ((await read($, pilote)) !== p) await update($, pilote, () => p)
}

/** Le contexte se remplit (%) : une goutte de sueur à partir de la moitié, deux gouttes et les joues rouges passé 70 % */
export const sueurDe = (pourcent: number): 0 | 1 | 2 => (pourcent >= 70 ? 2 : pourcent >= 50 ? 1 : 0)

/**
 * Son expérience : chaque outil lancé (le sien ou celui d'un sous-agent) lui
 * rapporte 1 point, chaque réussite fêtée 5, chaque mini qui lui rend son
 * travail 3. Gardée d'une session à l'autre (`$.store`, clé `xp`) : chaque
 * session ajoute ce qu'elle a gagné au total, sans écraser celui des autres.
 */
const XP_OUTIL = 1
const XP_REUSSITE = 5
const XP_RAPPORT = 3
/** Ce qu'il faut pour le niveau `n` : 50, 150, 300, 500, 750… (chaque niveau demande 50 points de plus que le précédent) */
export const seuilNiveau = (n: number) => 25 * n * (n + 1)
/** Son niveau pour `xp` points */
export function niveauDe(points: number): number {
  let n = Math.max(0, Math.floor((Math.sqrt(1 + (4 * Math.max(0, points)) / 25) - 1) / 2))
  while (seuilNiveau(n + 1) <= points) n++
  while (n > 0 && seuilNiveau(n) > points) n--
  return n
}
/**
 * L'insigne de son niveau : une médaille de bronze dès le 1 (un ruban au 3),
 * d'argent au 5, d'or au 10, l'étoile au 20, deux étoiles au 30, l'étoile dans
 * ses lauriers au 40, des lauriers qui rayonnent au 50
 */
export const insigneDe = (n: number): Insigne | undefined =>
  n >= 50 ? 'soleil' : n >= 40 ? 'laurier' : n >= 30 ? 'double' : n >= 20 ? 'etoile' : n >= 10 ? 'or' : n >= 5 ? 'argent' : n >= 3 ? 'ruban' : n >= 1 ? 'bronze' : undefined
/**
 * Son aura, une fois Légende (niveau 50) : un halo et des flammes de lumière,
 * des orbes qui gravitent autour de lui ; une couronne d'orbes et des flammes
 * plus hautes au 60, le cœur blanc au 75, l'arc-en-ciel et des braises au 100
 */
export const auraDe = (n: number): Aura | undefined => (n >= 100 ? 4 : n >= 75 ? 3 : n >= 60 ? 2 : n >= 50 ? 1 : undefined)
let xp = 0
/** Ce qu'il a gagné depuis que c'est noté : ajouté au total gardé (relu), pas écrit par-dessus */
let xpANoter = 0
/** Le plus haut niveau vu par cette session : deux outils lancés ensemble ne le font pas monter deux fois */
let niveauVu = 0
/** Un niveau atteint qu'il n'a pas encore fêté : il attend qu'on le voie (une session en arrière-plan ne le fête pas) */
let niveauAFeter: number | null = null
/** Ce qui se note, l'un après l'autre : deux écritures du total qui se croisent en perdraient une */
let notes: Promise<void> = Promise.resolve()

/** Il gagne `n` points ; passé un seuil, son total est noté (avec celui des autres sessions) et il monte de niveau */
async function gagne($: EngineInterface, n: number) {
  xp += n
  xpANoter += n
  // (un outil lancé : te regarder travailler nourrit sa curiosité)
  if (n === XP_OUTIL) ilRessent({ quoi: 'outil' }, await $.clock.now())
  if (niveauDe(xp) > niveauVu) await noteXp($)
}

/** Ajoute ce qu'il a gagné au total gardé, une note après l'autre */
function noteXp($: EngineInterface): Promise<void> {
  notes = notes.then(() => note($)).catch(() => {})
  return notes
}

/**
 * Le total gardé, relu (une autre session a pu y ajouter le sien), plus ce
 * qu'il a gagné ici. Une lecture ou une écriture ratée ne perd rien : il
 * réessaiera. Puis son niveau suit, et un niveau franchi se fête.
 */
async function note($: EngineInterface) {
  if (!xpANoter) return
  let garde: unknown
  try {
    garde = await $.store.get('xp')
  } catch {
    return
  }
  const ajout = xpANoter
  const total = (typeof garde === 'number' && garde >= 0 ? garde : 0) + ajout
  try {
    await $.store.set('xp', total)
  } catch {
    return
  }
  xpANoter -= ajout
  xp = total + xpANoter
  const nv = niveauDe(xp)
  if ((await read($, niveau)) !== nv) await update($, niveau, () => nv)
  if (nv > niveauVu) {
    niveauVu = nv
    niveauAFeter = nv
  }
  // les outils lancés depuis, comptés avec le reste de votre vie commune (ses hauts faits en dépendent)
  if (outilsANoter) {
    const n = outilsANoter
    outilsANoter = 0
    void compte($, v => ({ ...v, outils: v.outils + n }))
  }
  if (niveauAFeter !== null && dessine) await feteNiveau($)
}

/** Il fête son nouveau niveau, une fois par niveau (même avec plusieurs sessions ouvertes) */
async function feteNiveau($: EngineInterface) {
  const nv = niveauAFeter
  if (nv === null) return
  niveauAFeter = null
  let fete: unknown
  try {
    fete = await $.store.get('niveauFete')
  } catch {
    // illisible : il réessaiera (sans quoi un grade déjà acquis serait refêté)
    niveauAFeter = nv
    return
  }
  if (typeof fete === 'number' && fete >= nv) return
  await $.store.set('niveauFete', nv).catch(() => {})
  // un grade franchi (Compagnon, Artisan…, même en sautant plusieurs niveaux d'un coup) : sa cérémonie, au lieu de
  // l'étoile d'un niveau ordinaire
  const grade = gradeDe(nv) !== gradeDe(typeof fete === 'number' ? fete : 0) ? gradeDe(nv) : null
  const anim = grade ? 'ceremonie' : 'niveau'
  // (sa scène d'abord : un toast refusé ne la lui retire pas ; derrière une longue action, elle attend son tour sans
  // tomber : elle ne se rejouera pas)
  await scene($, anim, dureeScene(anim) * 1000, false, 5 * 60_000)
  ilRessent({ quoi: 'niveau' }, await $.clock.now())
  try {
    // son aura qui naît (Légende) ou qui s'intensifie, dite avec le reste
    const avant = auraDe(typeof fete === 'number' ? fete : 0)
    const aura = auraDe(nv) !== avant ? (avant ? ' Son aura s’intensifie ✨' : ' Une aura l’entoure ✨') : ''
    $.ui.toast((grade ? `🎖 Clawd devient ${grade}, au niveau ${nv} !` : `⭐ Clawd passe au niveau ${nv} !`) + aura, { timeoutMs: 6000 })
  } catch {
    // pas de toast ici : son étoile suffit
  }
}

/** Le palier de son feu de camp d'après sa série : rien, dès 2 jours, une semaine, un mois (la bande et le fond de l'app) */
const flammeDe = (n: number): 0 | 1 | 2 | 3 => (n >= 30 ? 3 : n >= 7 ? 2 : n >= 2 ? 1 : 0)

/** Ce que la session lui fait porter (sa visière, sa sueur, son insigne, sa flamme de série, son aura) ; son déguisement du jour s'y ajoute */
async function tenueSession($: EngineInterface): Promise<Tenue> {
  const s = await read($, transpire)
  // (son niveau lu une fois : son insigne et son aura disent le même)
  const nv = await read($, niveau)
  const i = insigneDe(nv)
  const flamme = flammeDe(await read($, serieVivante))
  // son aura, seulement en pause : pendant que Claude travaille, elle s'efface
  const a = auTravail ? undefined : auraDe(nv)
  return { visiere: (await read($, pilote)) === true, ...(s === 1 || s === 2 ? { sueur: s } : {}), ...(i ? { insigne: i } : {}), ...(flamme ? { flamme } : {}), ...(a ? { aura: a } : {}) }
}

// ------------------------------------------------------ ses visiteurs

/** Une visite rare au repos : à peu près une activité sur 120 */
const VISITE_P = 1 / 120
/** Et pas deux visites à moins de deux heures d'écart (gardé d'une session à l'autre) */
const VISITE_ECART = 2 * 3_600_000
let derniereVisite = 0

/**
 * Le visiteur qui passe sur sa petite scène au lieu de son activité, s'il en
 * vient un : une fois sur trois la Clawdette (à toute heure), sinon un chat
 * le jour, une étoile filante le soir (de 20 h à 6 h). Le hasard se décide
 * ici, jamais dans le dessin.
 */
export function visiteur(maintenant: number, derniere: number, hasard: number): ClawdAnim | null {
  if (maintenant - derniere < VISITE_ECART || hasard >= VISITE_P) return null
  if (hasard < VISITE_P / 3) return 'clawdette'
  const heure = new Date(maintenant).getHours()
  return heure >= 20 || heure < 6 ? 'filante' : 'chat'
}

/** Son activité au repos : un visiteur, rarement (il s'en souvient d'une session à l'autre), sinon son tirage */
async function activiteAuRepos($: EngineInterface, maintenant: number) {
  const v = visiteur(maintenant, derniereVisite, Math.random())
  if (!v) return tirage(maintenant)
  derniereVisite = maintenant
  derniereScene = v
  await $.store.set('visiteA', maintenant).catch(() => {})
  return { anim: v }
}

/**
 * Compte le temps passé à déménager et dit où reprendre la scène (en
 * secondes) : ses cartons restent où il les a laissés.
 */
function reprise(anim: ClawdAnim | null, maintenant: number) {
  // l'horloge est repartie de zéro : on recommence au début
  if (boulotDepuis !== null && maintenant < boulotDepuis) {
    boulotDepuis = null
    boulotJoue = 0
    boulotAttente = 0
  }
  if (anim === 'boulot') {
    if (boulotDepuis === null) {
      // un nouveau tour : sa boucle repart du début (chez lui, les cartons lui tombent du ciel)
      if (boulotTour !== toursFinis) {
        boulotJoue = 0
        boulotTour = toursFinis
      }
      boulotDepuis = maintenant
    }
  } else if (boulotDepuis !== null) {
    boulotJoue += Math.max(0, maintenant - boulotDepuis - boulotAttente)
    boulotDepuis = null
    boulotAttente = 0
  }
  return boulotJoue / 1000
}

/** Où en est son déménagement à cet instant (s) */
const boulotEnCours = (maintenant: number) => (boulotJoue + (boulotDepuis === null ? 0 : Math.max(0, maintenant - boulotDepuis - boulotAttente))) / 1000

/**
 * Son déménagement de ce tour, s'il l'a laissé en route (pas au début de sa
 * boucle, où il est chez lui sans carton) : où il est et ses cartons, pour
 * jouer là ce qui l'interrompt. Null sinon (à son coin).
 */
function boulotEnPlace(maintenant: number): EnPlace | null {
  if (boulotTour !== toursFinis) return null
  const deja = boulotEnCours(maintenant)
  return deja % dureeBoulot() < 0.05 ? null : etatBoulot(deja)
}

/**
 * Où il est en ce moment dans son coin, et ce qui est posé autour de lui,
 * d'après ce que son coin montrait : en route d'une scène à l'autre, au
 * milieu de ses cartons, ou là où en est sa scène. Null avant le premier
 * dessin.
 */
function lieuActuel(maintenant: number, faitBoulot = boulotEnCours(maintenant)): EnPlace | null {
  if (retourChez && enRetour(maintenant)) {
    const u = (maintenant - retourChez.debut) / 1000 / dureeTrajet(retourChez)
    return { x: +(retourChez.etat.x + (retourChez.vers - retourChez.etat.x) * u).toFixed(1), decor: retourChez.etat.garde || u < 0.5 ? retourChez.etat.decor : '' }
  }
  if (!coinVu) return null
  if (coinVu.enPlace) return coinVu.enPlace
  if (coinVu.anim === 'boulot') return etatBoulot(faitBoulot)
  const t = Math.max(0, (maintenant - coinVu.depuis) / 1000 - coinVu.decale)
  // une scène jouée une fois (un passage) le laisse là où elle finit ; une boucle (sa balade), là où elle en est
  return etatScene(coinVu.anim, coinVu.passage ? Math.min(t, dureeScene(coinVu.anim) - 0.001) : t)
}

/** Lance une activité (ou la balade si `null`) pour sa durée naturelle ; `puis` : celle qui la suit (après sa pensée, ou son clin d'œil complice). */
async function occupe($: EngineInterface, prochaine: { anim: ClawdAnim; puis?: ClawdAnim } | null) {
  const ms = dureeScene(prochaine?.anim ?? 'balade') * 1000
  finActivite = (await $.clock.now()) + ms
  await update($, activite, () => (prochaine ? { anim: prochaine.anim } : null))
  // (ce qu'il joue comble ce que ça comble : son cookie, sa faim ; choisi exprès ou tiré au sort)
  if (prochaine) esprit = comble(esprit, prochaine.anim)
  // l'activité va au bout : ce qui attendait passe alors, et l'affichage suit aussitôt (le rendu ne repasse
  // que si un état change) : au travail ou avec son équipe, ses cartons ou son chantier ; au repos, sa balade ;
  // s'il a sommeil, il s'endort
  if (prochaine) {
    const fin = finActivite
    $.clock.after(ms + 50, () =>
      void (async () => {
        if (finActivite === fin && (await read($, activite)) !== null) {
          const maintenant = await $.clock.now()
          if (sommeilEnAttente && !auTravail) await sEndort($, maintenant, sommeilEnAttente.nuit)
          else if (auTravail || (await read($, copains)).length) await update($, activite, () => null)
          else await occupe($, prochaine.puis ? { anim: prochaine.puis } : null)
        }
        await suivanteScene($)
      })().catch(() => {}),
    )
  }
}

// ------------------------------------------------------ ta pause

/** Au-delà de ce temps sans rien faire, tu as fait une pause */
const PAUSE_MS = 15 * 60_000
/** Après ce temps à enchaîner sans pause, il te rappelle d'en faire une */
const ENCHAINE_MS = 2 * 3_600_000
/**
 * Ta séance de travail : depuis quand tu enchaînes, ton dernier signe de vie,
 * et s'il t'a déjà proposé une pause. Gardée d'une session à l'autre : ouvrir
 * une nouvelle session n'est pas une pause.
 */
type Enchaine = { debut: number; dernier: number; rappel: boolean }
let enchaine: Enchaine | null = null

const estEnchaine = (v: unknown): v is Enchaine =>
  typeof v === 'object' && v !== null && typeof (v as Enchaine).debut === 'number' && typeof (v as Enchaine).dernier === 'number'

/**
 * Relit ta séance telle que toutes les sessions l'ont notée, et la fusionne
 * avec la sienne : tu travailles dans plusieurs sessions, c'est une seule
 * séance (sinon chacune te tendrait son verre d'eau, ou croirait à une pause
 * pendant que tu travaillais dans l'autre). Deux séances qui se touchent (pas
 * de vraie pause entre elles) n'en font qu'une : le début le plus ancien, ton
 * dernier signe le plus récent, le rappel s'il est déjà fait ; sinon la plus récente.
 */
async function relitEnchaine($: EngineInterface) {
  const sauve = await $.store.get('enchaine').catch(() => undefined)
  if (!estEnchaine(sauve)) return
  const s = { debut: sauve.debut, dernier: sauve.dernier, rappel: sauve.rappel === true }
  const actuelle = enchaine
  if (!actuelle) enchaine = s
  else if (s.debut <= actuelle.dernier + PAUSE_MS && actuelle.debut <= s.dernier + PAUSE_MS) {
    enchaine = { debut: Math.min(actuelle.debut, s.debut), dernier: Math.max(actuelle.dernier, s.dernier), rappel: actuelle.rappel || s.rappel }
  } else if (s.dernier > actuelle.dernier) enchaine = s
}

/** Tu travailles : après une pause (ou un retour en arrière de l'horloge), une nouvelle séance commence. */
function travaille(maintenant: number) {
  if (!enchaine || maintenant - enchaine.dernier > PAUSE_MS || maintenant < enchaine.dernier) {
    enchaine = { debut: maintenant, dernier: maintenant, rappel: false }
  } else enchaine.dernier = maintenant
}

/**
 * Fin d'un tour : vrai, une seule fois par séance, si tu enchaînes depuis
 * deux heures et qu'il peut te le montrer maintenant (sinon, au tour
 * suivant). La séance est notée pour la session suivante.
 */
async function pauseDue($: EngineInterface, maintenant: number, peutMontrer: boolean) {
  await relitEnchaine($)
  travaille(maintenant)
  const due = peutMontrer && !enchaine!.rappel && maintenant - enchaine!.debut >= ENCHAINE_MS
  if (due) enchaine!.rappel = true
  await $.store.set('enchaine', { ...enchaine! }).catch(() => {})
  return due
}

// ---------------------------------------------- ses numéros sur toute la bande

/** Claude travaille, tel que la bande le montre (`isWorking`, noté à chaque dessin) */
let auTravail = false
/** La bande se dessine sur desktop (noté à chaque dessin) : ailleurs, la grande scène ne se voit pas */
let bureau = false
export const surBureau = () => bureau
/** Claude est en plein tour (tel que la bande le montre) */
export const enTour = () => auTravail
/** Sa bande a été dessinée au moins une fois dans ce module (la session est affichée quelque part) */
let dessine = false
/** Atelier lui fait une place dans sa rangée (la bande d'une app qui empile une rangée par mod) : la sienne s'efface */
let chezAtelier = false
export const aEteDessine = () => dessine
/** La largeur de la bande, en cases (noté à chaque dessin) : le cadre la montre */
let colonnes = 0
/** La largeur de la bande en px, si on la connaît : ses trajets se mesurent dessus (ses durées en dépendent) */
const largeurBande = () => (colonnes > 0 ? Math.round(colonnes * CELLULE) : undefined)
/** Son dernier numéro (ms) : ils restent rares, pour surprendre */
let dernierNumero = 0
/** Son dernier rappel (« il est temps de changer de conversation ») : au plus un toutes les 10 min */
let dernierRappel = 0
const RAPPEL_MS = 10 * 60_000
/** La dernière fois qu'il t'a montré le bouton Installer (un nouvel APK attend) : au plus une fois toutes les 30 min */
let dernierInstalle = 0
const INSTALLE_MS = 30 * 60_000
/** La dernière fois qu'il est venu te montrer le bouton Commit (des modifs qui attendent) : au plus une fois toutes les 20 min */
let dernierPresse = 0
const PRESSE_MS = 20 * 60_000
/** Ses coups de pouce restés sans suite (le bouton toujours « à montrer ») */
let pressesSansSuite = 0
/** Au repos, un numéro au plus toutes les 6 min ; pendant que Claude travaille, toutes les 20 min */
const ECART_REPOS = 6 * 60_000
/** Pendant que Claude travaille, un intermède sur la bande toutes les 4 min environ : ses cartons restent l'essentiel */
const ECART_TRAVAIL = 4 * 60_000
/** Son dernier jeu de cartons (ms), et lequel : au moins 1 min 30 entre deux, jamais deux fois le même de suite */
let dernierJeuCartons = 0
let jeuCartonsAvant: ClawdAnim | null = null
const ECART_CARTONS = 90_000
/** Passé cet écart, sa chance d'en jouer un à chaque coup d'œil (toutes les 4 s) : une fois toutes les 2 à 3 min environ */
const JEU_CARTONS_P = 1 / 12
/** Le temps de déménagement (s) dans un tour avant son premier jeu de cartons */
const BOULOT_AVANT_JEU = 60

/** Ce qu'atelier dessine sur la bande (rien quand atelier n'est pas là) */
/** Ce qu'il voit de la bande, pour /clawd voit : la bande partagée d'atelier (null s'il n'en publie pas), sa largeur, ce qu'il tient */
/** Ses derniers dessins (le rendu qui repasse) : un dessin sans image refaite, pendant qu'on le voit repartir, c'est l'app qui a remonté la bande */
const notesDessins: { t: number; anim: string; refaite: string | null; surface: string }[] = []
export const derniersDessins = () => [...notesDessins]
/** Ce qui a changé entre deux clés de dessin (scène | couleur | minis | rapport | tenue) */
function pourquoiRefaite(avant: string, apres: string) {
  const noms = ['scène', 'couleur', 'minis', 'rapport', 'tenue', 'place', 'passage']
  const a = avant.split('|')
  const b = apres.split('|')
  return noms.filter((_, i) => a[i] !== b[i]).join(', ') || 'autre'
}
/** Deux clés de dessin de la même scène, au même endroit, qui ne diffèrent que par sa couleur ou sa tenue */
function memeScene(avant: string, apres: string) {
  const a = avant.split('|')
  const b = apres.split('|')
  return a.length === b.length && a.every((v, i) => i === 1 || i === 4 || v === b[i])
}

export async function vueBande($: EngineInterface) {
  return { scene: await read($, sceneAtelier), masque: (await read($, atelierMasque)) === true, largeur: largeurBande(), tenus: await read($, emprunts), numero: await read($, numero), bureau, dort: (await read($, dort)) === true }
}

async function elementsBande($: EngineInterface) {
  const s = await read($, sceneAtelier)
  return Array.isArray(s?.elements) ? s.elements : []
}

/**
 * Il joue un numéro sur toute la bande (bande.ts), si ce qu'il vise est là :
 * il prend l'original au moment voulu (atelier ne le dessine plus) et le rend
 * toujours. Vrai s'il le joue.
 */
export async function joueNumero($: EngineInterface, nom: string, vise?: string): Promise<boolean> {
  refus = null
  try {
    // la grande scène ne se voit que sur desktop ; jamais deux numéros à la fois
    if (!bureau || sondage) return non('bureau')
    if (await read($, numero)) return non('occupe')
    // une scène ou une activité qui se joue va au bout : le numéro la cacherait
    const avant = await $.clock.now()
    if ((enScene && avant < enScene.fin && !sansFin(enScene.ms)) || ((await read($, activite)) !== null && avant < finActivite)) return non('occupe')
    const elements = await elementsBande($)
    const largeur = largeurBande()
    // sa variante, tirée une fois (ses pas en dépendent, le dessin aussi), et ses minis du coin, qui le regardent
    const variante = Math.random()
    const coin = (await read($, copains)).slice(0, 3)
    const figurants = coin.map(c => teinteConnue(c.modele)?.O ?? null)
    // (l'id du sous-agent de chacun : il va à sa pastille, `agent-<id>`)
    const minis = coin.map(c => c.id)
    const partie = { variante, ...(vise ? { vise } : {}), ...(figurants.length ? { figurants, minis } : {}) }
    // il est en route d'une scène à l'autre : le numéro attendra qu'il soit arrivé
    if (enRetour(avant)) return non('occupe')
    // (de quoi le jouer d'ici, d'abord)
    if (!prepareNumero(nom, elements, largeur, departDe((lieuActuel(avant) ?? { x: 0 }).x), partie)) return non('rien')
    // son dessin, une fois pour toutes : atelier le pose par-dessus la bande, et le recale à chaque dessin sur son début
    const couleur = teinte((await read($, modele)) ?? (await $.session.model().catch(() => null)))
    const porte = await tenueSession($)
    const maintenant = await $.clock.now()
    // sans await d'ici à son lancement : il part de là où il est à cet instant (en plein déménagement, au milieu de sa
    // balade…), y revient, et son déménagement s'arrête pile là ; ce qui est posé autour de lui (ses cartons) l'attend dans
    // son coin
    // (ton geste, cliqué pendant ces await, est passé devant : le numéro lui laisse la place)
    if (enRetour(maintenant) || (enScene && maintenant < enScene.fin && !sansFin(enScene.ms))) return non('occupe')
    const ici = lieuActuel(maintenant) ?? { x: 0, decor: '' }
    const depart = departDe(ici.x)
    const prep = prepareNumero(nom, elements, largeur, depart, partie)
    if (!prep) return non('rien')
    const id = Math.random()
    // son dessin reste un peu après la fin, au repos : l'animation, partie en retard, finit sans être coupée
    const fin = maintenant + (prep.duree + RETENUE) * 1000
    const n = { id, nom, elements, debut: maintenant, fin, cibles: prep.cibles, ...(largeur ? { largeur } : {}), ...(depart ? { depart } : {}), ...partie }
    // sa tenue le suit sur la bande : son déguisement du jour (lunettes, cernes, chapeau), sa visière, sa sueur, son insigne
    const svg = svgNumero({ ...n, colonnes }, couleur, tenueDe({ ...porte, deguise: deguisementDu(maintenant) }))
    // trop lourd pour le moteur (les dessins d'atelier qu'il promène) : il ne le joue pas, et n'y repense pas avant le prochain
    dernierNumero = maintenant
    if (svg.length > MAX_SVG) return non('lourd')
    // revérifié sans await avant de le poser : une scène a pu démarrer pendant qu'il préparait son dessin
    if (numeroLance || (enScene && maintenant < enScene.fin && !sansFin(enScene.ms))) return non('occupe')
    // dès maintenant, toute nouvelle scène attendra la fin du numéro
    numeroLance = true
    numeroLanceA = maintenant
    reprise(null, maintenant)
    lieuNumero = ici
    await update($, numero, () => n)
    await update($, grandeScene, () => ({ id, svg, hauteur: HAUTEUR_BANDE, debut: maintenant, fin }))
    // chaque cible empruntée dès que son dessin est là (sa copie, au repos dessus, la remplace : un texte et sa copie
    // l'un sur l'autre s'épaississaient), et rendue avec la fin du dessin seulement : jamais l'original ne revient
    // sous une copie qui bouge encore
    for (const emprunt of prep.emprunts) $.clock.after(Math.min(MARGE, Math.max(0, emprunt.de - MARGE)) * 1000, () => void prend($, id, emprunt.id, fin).catch(() => {}))
    $.clock.after((prep.duree + RETENUE) * 1000, () => void finNumero($, id).catch(() => {}))
    return true
  } catch {
    return non('rien')
  }
}

/** Pourquoi son dernier numéro demandé ne s'est pas joué (null : il s'est joué) */
export type Refus = 'bureau' | 'occupe' | 'rien' | 'lourd'
let refus: Refus | null = null
const non = (r: Refus) => ((refus = r), false)
export const dernierRefus = () => refus

/** Son mot de la nuit, à lire : il le pose (une bulle au-dessus de lui), ou l'efface une fois lu */
export async function poseMot($: EngineInterface, m: { id: string; date: string; message: string } | null) {
  const avant = await read($, motNonLu)
  if ((avant?.id ?? null) !== (m?.id ?? null)) await update($, motNonLu, () => m)
}

/** Tu as lu son mot (sa bulle, ou /clawd) : il ne le reposera plus */
export async function motLu($: EngineInterface) {
  const m = await read($, motNonLu)
  if (!m) return null
  // sa bulle s'en va d'abord : une mémoire qui rate (deux sessions qui y écrivent en même temps) ne la laissait plus à
  // l'écran après ton clic
  await update($, motNonLu, () => null)
  // sa carte le garde, en entier (ses mots)
  await update($, motGarde, () => ({ date: m.date, message: m.message }))
  // lu pour toutes ses sessions (une écriture ratée réessaie une fois)
  await $.store.set('mot-vu', m.id).catch(() => $.store.set('mot-vu', m.id)).catch(() => {})
  return m
}

/** Son mot lu dans une autre session (sa mémoire le dit) : sa bulle s'en va ici aussi */
async function motLuAilleurs($: EngineInterface) {
  const m = await read($, motNonLu)
  if (m && (await $.store.get('mot-vu').catch(() => null)) === m.id) await update($, motNonLu, () => null)
}

/** Il joue déjà un numéro */
export async function joueDeja($: EngineInterface) {
  return (await read($, numero)) !== null
}

/** Les numéros qu'il peut jouer maintenant avec ce qu'il y a sur la bande (pas ceux réservés à la demande, comme le cadre) */
export async function numerosPossibles($: EngineInterface): Promise<string[]> {
  const els = await elementsBande($)
  return Object.entries(NUMEROS)
    .filter(([nom, n]) => n.quand !== 'demande' && prepareNumero(nom, els, largeurBande()) !== null)
    .map(([nom]) => nom)
}

// ------------------------------------------------------------------ /clawd

/** La commande /clawd de base (son niveau, montre, voit) ; la version perso la remplace par la sienne, qui la reprend */
export const commandePublique = { active: true }

/** Une scène de Clawd existe-t-elle sous ce nom ? */
export const estScene = (anim: unknown): anim is ClawdAnim => typeof anim === 'string' && Object.hasOwn(EMOJI, anim)

/** Il joue une scène devant toi, à ta demande : sa durée naturelle (entre 4 et 15 s ; une chorégraphie, en entier) */
export async function joueDevantToi($: EngineInterface, anim: ClawdAnim) {
  // dans la file de ses scènes : il finit celle en cours avant, puis elle passe la première
  const s = dureeScene(anim) * 1000
  await scene($, anim, estChoregraphie(anim) ? Math.min(45_000, s) : Math.min(15_000, Math.max(4000, s)), true, 60_000)
}

/**
 * /clawd montre <numéro | bande> : un numéro sur toute la bande (« bande » : au
 * hasard parmi ceux qu'il peut jouer), ou pourquoi pas ; null quand ce n'en
 * est pas un.
 */
export async function montreNumero($: EngineInterface, quoi: string): Promise<string | null> {
  const nom = quoi.trim().toLowerCase()
  if ((nom === 'bande' || estNumero(nom)) && !surBureau()) return 'La grande scène ne se voit que dans l’app de bureau.'
  if (nom === 'bande') {
    // au hasard, parmi ce qu'il peut jouer avec ce qu'il y a sur la bande (le tour de la bande, au moins)
    if (await joueDeja($)) return 'Il joue déjà un numéro : attends qu’il ait fini.'
    const choix = await numerosPossibles($)
    const pris = choix.length ? choix[Math.floor(Math.random() * choix.length)]! : 'tournee'
    if (await joueNumero($, pris)) return `👀 Regarde-le : son numéro « ${pris} ».`
    if (dernierRefus() === 'occupe') return 'Il finit d’abord ce qu’il fait (une scène, une activité ou un numéro) : réessaie dans quelques secondes.'
    return 'Pas maintenant : il ne trouve rien à jouer sur la bande.'
  }
  if (!nom || !estNumero(nom)) return null
  if (await joueNumero($, nom)) return nom === 'cadre' ? '📐 Le cadre, pendant 20 s : fais une capture de la bande.' : `👀 Regarde-le : son numéro « ${nom} ».`
  // pourquoi pas : il joue déjà, son dessin serait trop lourd, ou ce qu'il lui faut n'est pas là (et quoi)
  const r = dernierRefus()
  if (r === 'occupe') return 'Il finit d’abord ce qu’il fait (une scène, une activité ou un numéro) : réessaie dans quelques secondes.'
  if (r === 'lourd') return `Pas maintenant : avec ce qu’il y a sur la bande, « ${nom} » serait trop lourd à dessiner.`
  if ((await vueBande($)).masque) return `Rien à viser pour « ${nom} » : le bandeau d’atelier est masqué. Tape /atelier pour le ré-afficher.`
  const besoin = NUMEROS[nom]?.besoin
  const autres = (await numerosPossibles($)).filter(x => x !== nom)
  return `Rien à viser pour « ${nom} » en ce moment${besoin ? ` : il lui faut ${besoin}` : ''}.${autres.length ? ` Jouables maintenant : ${autres.join(', ')}.` : ''}`
}

/** /clawd voit : ce qu'il voit de la bande, et ce qu'il peut y jouer (et pourquoi pas) : pour comprendre un numéro qui ne se joue pas */
export async function voit($: EngineInterface) {
  const v = await vueBande($)
  const els = Array.isArray(v.scene?.elements) ? v.scene.elements : []
  const lignes = [
    v.bureau ? '🖥️ App de bureau : la grande scène peut se voir.' : '⚠️ Pas sur l’app de bureau (ou pas encore dessiné) : pas de grande scène.',
    // (atelier masqué ou sans rien à montrer publie une bande vide : il est là, mais rien n'est à viser)
    v.masque
      ? '📐 Le bandeau d’atelier est masqué : tape /atelier pour le ré-afficher, et il aura de quoi jouer.'
      : v.scene && (v.scene.lignes ?? []).length
        ? `📐 Bande d’atelier (largeur ${v.largeur ?? `~${LARGEUR_BANDE}`} px, lignes ${(v.scene.lignes ?? []).join(' / ')}) :`
        : v.scene
          ? '📐 La bande d’atelier est vide : rien à montrer pour l’instant (pas de git, pas encore de quotas).'
          : '📐 Atelier ne publie pas de bande : il n’est pas chargé (Clawd pose alors ses numéros lui-même).',
    ...els.map(e => `  · ${e.id} (${e.etat}) ligne ${e.ligne}, x ${Math.round(e.x)}, ${Math.round(e.largeur)} px${e.dessin ? ', dessin' : ''}`),
    '🎪 Numéros :',
    ...Object.keys(NUMEROS).map(nom => `  · ${nom} : ${diagnostic(nom, els, v.largeur)}`),
    v.numero ? `▶️ En cours : ${v.numero.nom}` : '▶️ Aucun numéro en cours.',
    '🎞️ Ses derniers dessins (« image refaite » : elle repart ; sans, l’image ne change pas) :',
    ...derniersDessins().map(d => `  · ${new Date(d.t).toLocaleTimeString('fr-FR')} ${d.anim} (${d.surface})${d.refaite ? ` — image refaite : ${d.refaite}` : ''}`),
    v.tenus.length ? `✋ Il tient : ${v.tenus.map(x => x.id).join(', ')}` : '✋ Il ne tient rien.',
  ]
  return lignes.join('\n')
}

/** Son niveau, son grade, sa série et ses hauts faits, et ce qui fait monter son expérience */
export async function sonNiveau($: EngineInterface) {
  const nv = await read($, niveau)
  const g = gradeDe(nv)
  const suivant = prochainGrade(nv)
  const v = await lisVie($)
  const faits = Object.keys(v.faits).length
  return [
    `⭐ Niveau ${nv}${g ? ` · ${g}` : ''} · ${xp} XP · encore ${Math.max(0, seuilNiveau(nv + 1) - xp)} pour le niveau ${nv + 1}${suivant ? ` · ${suivant.nom} au niveau ${suivant.niveau}` : ''}`,
    `${v.serie.n > 1 ? `🔥 ${v.serie.n} jours de suite ensemble · ` : ''}🏅 ${faits} haut${faits > 1 ? 's' : ''} fait${faits > 1 ? 's' : ''} sur ${FAITS.length} (/clawd livret) · un outil lancé : 1 XP, une réussite : 5, un mini qui rend son travail : 3`,
  ].join('\n')
}

// ------------------------------------------------------ votre vie commune

/** Ce qu'il garde de votre vie commune (`$.store`, clé `vie`), d'une session à l'autre */
type Vie = {
  outils: number
  sessions: number
  delivrances: number
  pireSerie: number
  pushs: { jour: string; n: number }
  /** sa série ; `grace` : le dernier jour manqué qu'il t'a pardonné (un par semaine) */
  serie: { jour: string; n: number; record: number; grace?: string }
  /** la première fois qu'il t'a vu (ms) */
  adopte: number | null
  /** ses hauts faits : leur id, et le jour où il l'a gagné */
  faits: Record<string, string>
}
const VIE_VIDE: Vie = { outils: 0, sessions: 0, delivrances: 0, pireSerie: 0, pushs: { jour: '', n: 0 }, serie: { jour: '', n: 0, record: 0 }, adopte: null, faits: {} }
/** Ce qu'il garde, relu pour l'afficher (une lecture ratée : rien) */
const lisVie = async ($: EngineInterface): Promise<Vie> => vieDe(await $.store.get('vie').catch(() => null))
/** Ce qu'il garde, d'après sa valeur stockée (une valeur absente ou abîmée repart de zéro, champ par champ) */
function vieDe(brut: unknown): Vie {
  const v = brut as Partial<Vie> | null
  if (!v || typeof v !== 'object') return { ...VIE_VIDE, pushs: { ...VIE_VIDE.pushs }, serie: { ...VIE_VIDE.serie }, faits: {} }
  const nombre = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0)
  return {
    outils: nombre(v.outils),
    sessions: nombre(v.sessions),
    delivrances: nombre(v.delivrances),
    pireSerie: nombre(v.pireSerie),
    pushs: v.pushs && typeof v.pushs.jour === 'string' ? { jour: v.pushs.jour, n: nombre(v.pushs.n) } : { ...VIE_VIDE.pushs },
    serie:
      v.serie && typeof v.serie.jour === 'string'
        ? { jour: v.serie.jour, n: nombre(v.serie.n), record: nombre(v.serie.record), ...(typeof v.serie.grace === 'string' ? { grace: v.serie.grace } : {}) }
        : { ...VIE_VIDE.serie },
    adopte: typeof v.adopte === 'number' ? v.adopte : null,
    faits: v.faits && typeof v.faits === 'object' ? Object.fromEntries(Object.entries(v.faits).filter(([, j]) => typeof j === 'string')) : {},
  }
}
/** Les outils lancés depuis la dernière note (comptés avec son expérience, pas un par un) */
let outilsANoter = 0
/** Une session ouverte, pas encore comptée : elle l'est quand on la voit (un `claude -p`, une session en arrière-plan ne comptent pas) */
let sessionANoter: number | null = null
/** Le souvenir de la veille, joué quand on le voit (une session en arrière-plan ne le gâche pas) */
let souvenirAJouer: number | null = null
/** Ses hauts faits gagnés, pas encore fêtés : il attend qu'on le voie */
let faitsAFeter: Fait[] = []

/**
 * Il note quelque chose de votre vie commune (relu, puis écrit : une autre
 * session a pu y ajouter le sien), une note après l'autre, puis regarde s'il
 * a gagné un haut fait.
 */
function compte($: EngineInterface, f: (v: Vie) => Vie): Promise<void> {
  notes = notes
    .then(async () => {
      const maintenant = await $.clock.now()
      const caressees = await read($, caresses)
      // (une lecture ratée abandonne la note, au lieu d'écrire une vie vide par-dessus la vraie)
      const v = f(vieDe(await $.store.get('vie')))
      const nouveaux = !dessine ? [] : nouveauxFaits(
        {
          outils: v.outils,
          sessions: v.sessions,
          caresses: typeof caressees === 'number' ? caressees : 0,
          delivrances: v.delivrances,
          pireSerie: v.pireSerie,
          pushsDuJour: v.pushs.jour === journee(maintenant) ? v.pushs.n : 0,
          serie: v.serie.n,
          meilleureSerie: v.serie.record,
          joursEnsemble: v.adopte === null ? 0 : Math.floor((maintenant - v.adopte) / 86_400_000),
          heure: new Date(maintenant).getHours(),
        },
        new Set(Object.keys(v.faits)),
      )
      for (const n of nouveaux) v.faits[n.id] = journee(maintenant)
      await $.store.set('vie', v)
      const n = ardeur(v, maintenant)
      if ((await read($, serieVivante)) !== n) await update($, serieVivante, () => n)
      feuAllume = n >= 2
      faitsAFeter.push(...nouveaux)
      if (faitsAFeter.length && dessine) await feteFaits($)
    })
    .catch(() => {})
  return notes
}

/** Une nouvelle journée ensemble : sa série continue (c'était hier) ou repart ; et sa date d'adoption, la première fois */
const nouvelleJournee = (maintenant: number) => (v: Vie): Vie => {
  const jour = journee(maintenant)
  const adopte = v.adopte ?? maintenant
  // (un jour plus ancien que le dernier compté ne fait jamais reculer sa série)
  if (v.serie.jour === jour || jourEnMs(v.serie.jour) > jourEnMs(jour)) return { ...v, adopte }
  // (un jour manqué lui est pardonné, un par semaine : la série continue, sans compter le jour manqué)
  const pardon = !ilYA(v, maintenant, 1) && enGrace(v, maintenant)
  const n = ilYA(v, maintenant, 1) || pardon ? v.serie.n + 1 : 1
  const grace = pardon ? journee(maintenant - 86_400_000) : v.serie.grace
  return { ...v, adopte, serie: { jour, n, record: Math.max(v.serie.record, n), ...(grace ? { grace } : {}) } }
}

/** Un jour (`journee`) en ms, pour les comparer (0 : pas de jour) */
const jourEnMs = (j: string) => {
  const m = /^(\d+)-(\d+)-(\d+)$/.exec(j)
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime() : 0
}
/** Son dernier jour compté date-t-il de `jours` jours (0 : aujourd'hui) ? */
const ilYA = (v: Vie, maintenant: number, jours: number) => v.serie.jour === journee(maintenant - jours * 86_400_000)
/** Hier manqué, et pardonnable : son dernier jour compté est avant-hier, et son dernier pardon date d'une semaine au moins */
const enGrace = (v: Vie, maintenant: number) =>
  ilYA(v, maintenant, 2) && (!v.serie.grace || Math.round((jourEnMs(journee(maintenant - 86_400_000)) - jourEnMs(v.serie.grace)) / 86_400_000) >= 7)
/** Sa série encore vivante (son dernier jour compté est aujourd'hui ou hier, ou son jour de grâce), sinon 0 */
const vivante = (v: Vie, maintenant: number) => (ilYA(v, maintenant, 0) || ilYA(v, maintenant, 1) || enGrace(v, maintenant) ? v.serie.n : 0)
/** Ce qui nourrit sa flamme : sa série, un palier plus bas pendant son jour de grâce (sans s'éteindre) */
const ardeur = (v: Vie, maintenant: number) => {
  const n = vivante(v, maintenant)
  return !enGrace(v, maintenant) ? n : n >= 30 ? 7 : n >= 7 ? 2 : n
}

/** Il fête ses hauts faits tout neufs, un par un : une petite fête, la cérémonie pour un épique ou un légendaire */
async function feteFaits($: EngineInterface) {
  const faits = faitsAFeter
  faitsAFeter = []
  for (const f of faits) {
    const grand = f.rarete === 'épique' || f.rarete === 'légendaire'
    await scene($, grand ? 'ceremonie' : 'fete', grand ? dureeScene('ceremonie') * 1000 : 4000, false, 5 * 60_000)
    try {
      $.ui.toast(`🏅 Haut fait ${f.rarete} : ${f.emoji} ${f.titre}`, { timeoutMs: 8000 })
    } catch {
      // pas de toast ici : sa fête suffit, et le livret le garde
    }
  }
}

/** Son livret (/clawd livret) : ses grades, ses hauts faits avec leur date, votre vie commune */
export async function livret($: EngineInterface) {
  const nv = await read($, niveau)
  const v = await lisVie($)
  const maintenant = await $.clock.now()
  const caressees = await read($, caresses)
  const grades = GRADES.map(g => `${nv >= g.niveau ? '🎖' : '▫️'} ${g.nom} (niveau ${g.niveau})`)
  // (un légendaire pas encore gagné garde son mystère)
  const date = (j: string) => j.replace(/-(\d)(?=-|$)/g, '-0$1')
  const faits = FAITS.map(f => (v.faits[f.id] ? `${f.emoji} ${f.titre} · ${f.rarete} · le ${date(v.faits[f.id]!)}` : `▫️ ${f.rarete === 'légendaire' ? '???' : f.titre} · ${f.rarete}`))
  return [
    `📘 Le livret de Clawd · niveau ${nv}${gradeDe(nv) ? ` · ${gradeDe(nv)}` : ''}`,
    '',
    'Ses grades :',
    ...grades.map(l => `  ${l}`),
    '',
    `Ses hauts faits (${Object.keys(v.faits).length}/${FAITS.length}) :`,
    ...faits.map(l => `  ${l}`),
    '',
    'Votre vie commune :',
    `  ${v.adopte !== null ? `🗓 ensemble depuis ${Math.floor((maintenant - v.adopte) / 86_400_000)} jour(s) · ` : ''}${v.sessions} session(s) · ${v.outils} outil(s) lancé(s) · ${typeof caressees === 'number' ? caressees : 0} caresse(s)`,
    `  🔥 ${v.serie.n} jour(s) de suite (record : ${v.serie.record}) · 🎆 ${v.delivrances} délivrance(s)`,
  ].join('\n')
}

/** /clawd de base : son niveau et son humeur ; montre <numéro | bande | scène> ; voit */
async function commandeDeBase($: EngineInterface, args: string) {
  if (/^montre/i.test(args)) {
    const quoi = args.replace(/^montre\s*/i, '').trim().toLowerCase()
    const numero = await montreNumero($, quoi)
    if (numero !== null) return numero
    if (estScene(quoi)) {
      await joueDevantToi($, quoi)
      return `👀 Regarde-le : ${quoi} ${EMOJI[quoi]}`.trimEnd()
    }
    return `Dis-lui quoi montrer : « bande », un numéro (${Object.keys(NUMEROS).join(', ')}) ou une scène (${Object.keys(EMOJI).join(', ')}).`
  }
  if (/^voi[st]/i.test(args)) return voit($)
  if (/^livret/i.test(args)) return livret($)
  if (/^th[èe]me/i.test(args)) return basculeTheme($, args)
  if (/^carte/i.test(args)) return ouvreCarteParCommande($, 'carte')
  if (/^mots?$/i.test(args)) return ouvreCarteParCommande($, 'mots')
  return [`${await sonNiveau($)}`, `🧠 En ce moment, ${decritHumeur(humeurActuelle(), (await read($, dort)) === true)}.`, `💭 ${await saPensee($)}`, '/clawd montre <numéro | bande | scène> · /clawd voit · /clawd livret · /clawd carte · /clawd mots · /clawd thème'].join('\n')
}

// ------------------------------------------------------------- sa carte

/** Son panneau : sa carte */
const CARTE = 'carte'

/**
 * Une leçon qu'il a apprise, pour l'onglet 🎓 de sa carte : sa date (AAAA-MM-JJ),
 * ce qu'elle lui a appris, et de quoi la revoir en direct, une scène (avec le
 * déguisement qui va avec) ou un numéro sur toute la bande. Sans l'une ni
 * l'autre, elle se voit en situation seulement. `rang` : son numéro (n° 12),
 * sur sa pastille, pour distinguer deux leçons du même jour.
 */
export type LeconCarte = { id: string; date: string; titre: string; texte: string; scene?: ClawdAnim; deguise?: Deguisement; numero?: string; rang?: number; famille?: string; duSoir?: boolean }

/**
 * Ce que la version perso ajoute à sa carte (posé par elle, à l'ouverture et
 * quand il a du nouveau) : une ligne (ses leçons, ses diplômes), ses
 * nouvelles, à lire en entier (sa leçon, son rêve, son dernier mot), et ses
 * leçons, la plus récente d'abord (`surRejeu` : prévenue de chaque scène
 * qu'il rejoue pour te la montrer, pas du vécu)
 */
export const carteEnPlus: {
  savoirs?: string
  nouvelles: { titre: string; texte: string }[]
  lecons?: LeconCarte[]
  surRejeu?: (anim: ClawdAnim) => void
} = { nouvelles: [] }

/** Sa vue de la carte ouverte : son portrait, ses mots ou ses leçons */
type VueCarte = 'carte' | 'mots' | 'lecons'
const lesLecons = () => carteEnPlus.lecons ?? []
/**
 * Tout ce qu'il sait faire en dehors de ses leçons du soir (savoirs.ts), dans
 * la forme d'une leçon : sa carte les montre et les rejoue de la même façon
 */
function sesSavoirsCarte(lecons: readonly LeconCarte[]): LeconCarte[] {
  const deLecons = new Set(lecons.flatMap(l => [l.scene, l.numero]).filter((x): x is ClawdAnim | string => Boolean(x)))
  return sesSavoirs(deLecons).map(v => ({
    id: v.id,
    date: '',
    titre: `${v.emoji} ${v.nom}`,
    texte: v.numero
      ? `Un numéro sur toute la bande${NUMEROS[v.numero]?.besoin ? ` : il lui faut ${NUMEROS[v.numero]!.besoin}` : ''}.`
      : `${v.famille}${v.duSoir ? ' · appris le soir' : ''}.`,
    famille: v.famille,
    duSoir: v.duSoir,
    ...(v.scene ? { scene: v.scene } : {}),
    ...(v.numero ? { numero: v.numero } : {}),
  }))
}

/** Il rejoue une leçon sur sa bande : sa scène (en entier si c'est une chorégraphie), ou son numéro ; false s'il n'y a rien à jouer, ou s'il ne peut pas */
async function joueLeconIci($: EngineInterface, l: LeconCarte): Promise<boolean> {
  // tu le lui demandes : il se réveille s'il dormait (endormi, il ne jouait pas ce que tu lui demandais)
  await reveil($)
  if (l.numero) {
    // ta bande n'a pas ce qu'il lui faut : inutile d'attendre
    if (bureau && !sondage && !prepareNumero(l.numero, await elementsBande($), largeurBande())) return non('rien')
    // occupé (une petite scène de repos, une activité) : il la finit, puis il te la joue (une demi-minute au plus)
    for (let essai = 0; essai < 30; essai++) {
      if (await joueNumero($, l.numero)) return true
      if (dernierRefus() !== 'occupe') return false
      if (essai === 0) $.ui.toast('⏳ Il finit ce qu’il fait, puis il te la joue sur sa bande.', { timeoutMs: 4000 })
      await new Promise<void>(r => $.clock.after(1000, r))
    }
    return false
  }
  if (!l.scene) return false
  carteEnPlus.surRejeu?.(l.scene)
  const s = dureeScene(l.scene) * 1000
  await scene($, l.scene, estChoregraphie(l.scene) ? Math.min(45_000, s) : Math.min(15_000, Math.max(4000, s)), true, 60_000)
  return true
}

/** Sa date, courte, pour la pastille de la leçon (« 08/11 ») */
const dateCourte = (d: string) => (/^\d{4}-(\d{2})-(\d{2})$/.exec(d) ? `${d.slice(8, 10)}/${d.slice(5, 7)}` : d)
/** Ses mini-Clawds pour une démo qui en a besoin (le sifflet du chef) */
const MINIS_DEMO: Mini[] = [{ fait: 'marche', couleur: TEINTES.haiku }, { fait: 'cherche', couleur: TEINTES.sonnet }, { fait: 'ecrit', couleur: TEINTES.fable }]

/** Ce que sa carte montre de lui, d'après ce qu'il garde */
async function ficheDe($: EngineInterface): Promise<Fiche> {
  const nv = await read($, niveau)
  const v = await lisVie($)
  const maintenant = await $.clock.now()
  const caressees = await read($, caresses)
  const sonModele = (await read($, modele)) ?? (await $.session.model().catch(() => null))
  const famille = /haiku|sonnet|opus|fable/i.exec(sonModele ?? '')?.[0]?.toLowerCase() ?? 'opus'
  return {
    niveau: nv,
    xp,
    xpDe: seuilNiveau(nv),
    xpA: seuilNiveau(nv + 1),
    grade: gradeDe(nv),
    prochain: prochainGrade(nv),
    modele: famille.charAt(0).toUpperCase() + famille.slice(1),
    couleur: teinte(sonModele),
    humeur: humeurActuelle(),
    dort: (await read($, dort)) === true,
    outils: v.outils,
    sessions: v.sessions,
    delivrances: v.delivrances,
    serie: vivante(v, maintenant),
    record: v.serie.record,
    caresses: typeof caressees === 'number' ? caressees : 0,
    joursEnsemble: v.adopte === null ? null : Math.floor((maintenant - v.adopte) / 86_400_000),
    faits: Object.keys(v.faits),
    ...(carteEnPlus.savoirs ? { savoirs: carteEnPlus.savoirs } : {}),
    pensee: await saPensee($),
  }
}

/** Ses nouvelles, à lire en entier : son dernier mot lu, puis ce que la version perso y ajoute (sans doublon) */
async function nouvellesDe($: EngineInterface) {
  const mot = await read($, motGarde)
  const toutes = [...(mot ? [{ titre: `💬 Son mot du ${mot.date}`, texte: mot.message }] : []), ...carteEnPlus.nouvelles]
  return toutes.filter((n, i) => toutes.findIndex(m => m.texte === n.texte) === i)
}

/**
 * Il te montre sa carte, ou ses mots en entier : dans un panneau, ou dans sa
 * bande, au-dessus de lui, là où l'app n'en ouvre pas. Déjà ouverte, elle
 * passe à cette vue ; `bascule` : déjà ouverte sur cette vue, elle se range.
 */
export async function montreCarte($: EngineInterface, vue: VueCarte, bascule = false): Promise<'panneau' | 'bande' | 'rangee'> {
  const avant = await read($, carteOuverte)
  const enPanneau = (await $.ui.panes().catch(() => [])).some(p => p.id === CARTE)
  if (avant !== null && (avant.enBande || enPanneau)) {
    if (bascule && avant.vue === vue) {
      await rangeCarte($)
      return 'rangee'
    }
    await update($, carteOuverte, () => ({ ...avant, vue }))
    return avant.enBande ? 'bande' : 'panneau'
  }
  // la vue d'abord : son panneau la lit dès son premier dessin
  await update($, carteOuverte, () => ({ vue, enBande: false }))
  // (au-dessus du prompt, toute sa hauteur plutôt qu'un tiers ; à côté de la conversation, sa largeur)
  const ouvert = await $.ui.open({ id: CARTE, title: 'Clawd', columns: 52, rows: 40 }).catch(() => null)
  if (ouvert?.isPlaced) return 'panneau'
  // pas de panneau ici : il ne reste pas ouvert sans qu'on le voie, sa carte s'ouvre dans sa bande
  if (ouvert) await $.ui.close({ id: CARTE }).catch(() => {})
  await update($, carteOuverte, () => ({ vue, enBande: true }))
  return 'bande'
}

/**
 * Sa carte ouverte se redessine quand ce qu'elle montre a changé (son
 * expérience, votre vie commune, son humeur au vingtième, ses nouvelles) :
 * rien de tout ça ne passe par un atome que son dessin lirait
 */
async function rafraichitCarte($: EngineInterface) {
  if ((await read($, carteOuverte)) === null) return
  const empreinte = [...texteCarte(await ficheDe($)), ...(await nouvellesDe($)).map(n => `${n.titre}|${n.texte}`), ...lesLecons().map(l => [l.id, l.titre, l.texte, l.scene, l.deguise, l.numero].join('|'))].join('\n')
  if ((await read($, carteAJour)) !== empreinte) await update($, carteAJour, () => empreinte)
}

/** Il range sa carte (son panneau, ou sa place dans sa bande) */
export async function rangeCarte($: EngineInterface) {
  await update($, carteOuverte, () => null)
  await $.ui.close({ id: CARTE }).catch(() => {})
}

/** /clawd carte (ou mots : ce qu'il t'a dit, en entier ; ou leçons : ce qu'il a appris) : sa carte, et où elle s'est ouverte */
export async function ouvreCarteParCommande($: EngineInterface, vue: VueCarte) {
  const quoi = vue === 'mots' ? '💬 Ses mots sont ouverts' : vue === 'lecons' ? '🎓 Ses leçons sont ouvertes' : '🪪 Sa carte est ouverte'
  return (await montreCarte($, vue)) === 'bande' ? `${quoi}, au-dessus de lui dans sa bande (✕ pour la ranger).` : `${quoi}.`
}

/**
 * Sa carte dessinée sur `cases` cases de large (dans son panneau, ou dans
 * sa bande : `enBande`, avec de quoi la ranger) : son portrait vivant et ce
 * qu'il est, ou ses mots, en entier. Le terminal, qui ne dessine pas de SVG,
 * l'a en mots.
 */
async function vueCarte($: EngineInterface, e: ResolveInput<'Pane' | 'AbovePrompt'>, cases: number, enBande: boolean) {
  const ouverte = await read($, carteOuverte)
  const lecons = lesLecons()
  const savoirs = sesSavoirsCarte(lecons)
  const vue: VueCarte = ouverte?.vue === 'mots' ? 'mots' : ouverte?.vue === 'lecons' ? 'lecons' : 'carte'
  // (lu ici : ce qu'elle montre a changé, elle se redessine)
  await read($, carteAJour)
  const f = await ficheDe($)
  const nouvelles = await nouvellesDe($)
  const { Box, Text, Button } = $.ui.resolve(e)
  const versVue = (v: VueCarte) => () => void montreCarte($, v).catch(() => {})
  const onglets = true
  const haut = (
    <Box key="carte-haut" flexDirection="row" gap={1} flexWrap="wrap">
      {onglets && <Button key="vue-carte" label="🪪 Sa carte" variant={vue === 'carte' ? 'primary' : 'secondary'} onPress={versVue('carte')} />}
      {(nouvelles.length > 0 || vue === 'mots') && <Button key="vue-mots" label={`💬 Ses mots (${nouvelles.length})`} variant={vue === 'mots' ? 'primary' : 'secondary'} onPress={versVue('mots')} />}
      <Button key="vue-lecons" label={lecons.length ? `🎓 Ses leçons (${lecons.length})` : `🎓 Ce qu’il sait (${savoirs.length})`} variant={vue === 'lecons' ? 'primary' : 'secondary'} onPress={versVue('lecons')} />
      {enBande && <Button key="ranger-carte" label="✕" plain onPress={() => void rangeCarte($).catch(() => {})} />}
    </Box>
  )
  if (vue === 'lecons') {
    // la leçon choisie (une date cliquée), sinon la plus récente
    const l = [...lecons, ...savoirs].find(x => x.id === ouverte?.lecon) ?? lecons[0] ?? savoirs[0]!
    const familles = [...new Set(savoirs.map(x => x.famille ?? ''))]
    const choisit = (id: string) => () => void update($, carteOuverte, c => (c ? { ...c, lecon: id } : c)).catch(() => {})
    // le numéro sur la bande d'exemple, dans sa carte (ta bande n'a pas toujours ce qu'il lui faut) : sur desktop seulement
    const demo = e.surface === 'desktop' && l.numero ? svgNumeroDemo(l.numero, teinte((await read($, modele)) ?? (await $.session.model().catch(() => null))), l.deguise) : null
    const besoin = l.numero ? NUMEROS[l.numero]?.besoin : undefined
    // (rejouée dans la carte : son dessin change de tour, il repart du début)
    const revoit = () => update($, carteOuverte, c => (c ? { ...c, tour: (c.tour ?? 0) + 1 } : c))
    const rejoue = () =>
      void (async () => {
        const ok = await joueLeconIci($, l)
        if (ok) return $.ui.toast(`👀 Regarde-le sur sa bande : ${l.titre}`, { timeoutMs: 6000 })
        if (!l.numero) return $.ui.toast('🎓 Rien à rejouer : cette leçon se voit en situation.', { timeoutMs: 6000 })
        const r = dernierRefus()
        if (demo) await revoit()
        $.ui.toast(
          r === 'occupe'
            ? '✋ Il est encore pris (son travail, ou un numéro en cours) : réessaie quand il aura fini.'
            : r === 'bureau'
              ? '✋ Sur sa bande, la grande scène ne se voit que dans l’app de bureau.'
              : `${demo ? '👀 Rejoué ici, sur une bande d’exemple' : '✋ Pas sur ta bande en ce moment'}${besoin ? ` : sur la tienne, il lui faut ${besoin}.` : '.'}`,
          { timeoutMs: 8000 },
        )
      })().catch(() => {})
    let direct = null
    if (demo && e.surface === 'desktop') {
      const { Svg } = $.ui.resolve(e)
      const largeur = Math.min(Math.floor(cases * CELLULE), demo.largeur)
      const tour = ouverte?.tour ?? 0
      direct = (
        <Svg
          key={`lecon-direct-${tour}`}
          source={demo.svg.replace(/<\/svg>$/, `<desc>tour ${tour}</desc></svg>`)}
          alt={`🎪 ${l.titre}`}
          width={largeur}
          height={Math.round((demo.hauteur * largeur) / demo.largeur)}
        />
      )
    } else if (e.surface === 'desktop' && l.scene) {
      const { Svg } = $.ui.resolve(e)
      // sa scène en direct, en boucle, avec le déguisement qui va avec (et ses minis pour le sifflet du chef)
      const minis = l.scene === 'sifflet' || l.scene === 'chef' ? MINIS_DEMO : []
      const largeur = Math.min(Math.floor(cases * CELLULE), 464)
      direct = (
        <Svg
          key="lecon-direct"
          source={svgScene(l.scene, minis, 0, teinte((await read($, modele)) ?? (await $.session.model().catch(() => null))), undefined, undefined, l.deguise)}
          alt={`${EMOJI[l.scene] ?? ''} ${l.titre}`.trim()}
          width={largeur}
          height={Math.round((TAILLE.hauteur * largeur) / TAILLE.largeur)}
        />
      )
    }
    return (
      <Box key="carte" flexDirection="column" gap={1}>
        {haut}
        {lecons.length > 0 && <Text key="titre-soir" bold>{`🌙 Ses leçons du soir (${lecons.length})`}</Text>}
        {lecons.length > 0 && (
          <Box key="lecon-dates" flexDirection="row" flexWrap="wrap" columnGap={1}>
            {lecons.map(x => (
              <Button key={`lecon-${x.id}`} label={x.rang ? `n° ${x.rang} · ${dateCourte(x.date)}` : dateCourte(x.date)} variant={x.id === l.id ? 'primary' : 'secondary'} onPress={choisit(x.id)} />
            ))}
          </Box>
        )}
        {direct}
        <Box key="lecon-texte" flexDirection="column">
          <Text bold color={f.couleur.O}>{l.date ? `🎓 ${dateCourte(l.date)} · ${l.titre}` : `🛠 ${l.titre}`}</Text>
          <Text wrap="wrap">{l.texte}</Text>
          {!l.scene && !l.numero && <Text dimColor>Rien à rejouer : elle se voit en situation.</Text>}
          {l.numero && !direct && <Text dimColor>Un numéro sur toute la bande : il le joue en vrai, au-dessus de son coin.</Text>}
          {l.numero && direct && <Text dimColor>{`Ici sur une bande d’exemple${besoin ? ` ; sur la tienne, il lui faut ${besoin}` : ''}.`}</Text>}
        </Box>
        <Box key="lecon-boutons" flexDirection="row" gap={1} flexWrap="wrap">
          {demo && <Button key="lecon-revoit" label="↻ Revoir ici" variant="secondary" onPress={() => void revoit().catch(() => {})} />}
          {(l.scene || l.numero) && <Button key="lecon-joue" label="▶ Qu’il la joue sur sa bande" onPress={rejoue} />}
        </Box>
        {/* tout ce qu'il sait faire d'autre, par famille (🌙 : appris le soir, sans fiche de leçon) */}
        <Text key="titre-ici" bold>{`🛠 Ce qu’il sait faire d’autre (${savoirs.length})`}</Text>
        {familles.map(fam => (
          <Box key={`famille-${fam}`} flexDirection="row" flexWrap="wrap" columnGap={1} alignItems="center">
            <Text dimColor>{`${fam} :`}</Text>
            {savoirs
              .filter(x => x.famille === fam)
              .map(x => (
                <Button key={`lecon-${x.id}`} label={`${x.duSoir ? '🌙' : ''}${x.titre}`} plain variant={x.id === l.id ? 'primary' : 'secondary'} onPress={choisit(x.id)} />
              ))}
          </Box>
        ))}
      </Box>
    )
  }
  if (vue === 'mots') {
    return (
      <Box key="carte" flexDirection="column" gap={1}>
        {haut}
        {nouvelles.length ? (
          nouvelles.map((n, i) => (
            <Box key={`mot-${i}`} flexDirection="column">
              <Text bold color={f.couleur.O}>{n.titre}</Text>
              <Text wrap="wrap">{n.texte}</Text>
            </Box>
          ))
        ) : (
          <Text dimColor>Pas de mot pour l’instant.</Text>
        )}
      </Box>
    )
  }
  if (e.surface === 'desktop') {
    const { Svg } = $.ui.resolve(e)
    // son portrait : sa scène de repos (ou son sommeil), avec ce qu'il porte aujourd'hui
    const tenueDuJour = tenueDe({ ...(await tenueSession($)), deguise: deguisementDu(await $.clock.now()) })
    const place = Math.floor(cases * CELLULE)
    const c = svgCarte(f, svgScene(f.dort ? 'dodo' : 'repos', [], 0, teinte((await read($, modele)) ?? (await $.session.model().catch(() => null))), undefined, undefined, tenueDuJour), enBande && place >= 560 ? 'paysage' : 'portrait')
    const largeur = Math.min(c.largeur, place)
    return (
      <Box key="carte" flexDirection="column" gap={1}>
        {haut}
        <Svg source={c.svg} alt={`Carte de ${texteCarte(f).join(' · ')}`} width={largeur} height={Math.round((c.hauteur * largeur) / c.largeur)} />
        {f.pensee && <Text key="pensee" wrap="wrap">{`💭 ${f.pensee}`}</Text>}
      </Box>
    )
  }
  return (
    <Box key="carte" flexDirection="column">
      {haut}
      {CLAWD_TEXTE.map((l, i) => (
        <Text key={`art-${i}`} color={f.couleur.O}>{l}</Text>
      ))}
      {texteCarte(f).map((l, i) => (
        <Text key={`ligne-${i}`} wrap="wrap">{l}</Text>
      ))}
    </Box>
  )
}

/** Il prend l'original, si son numéro est toujours en cours : jusqu'à la fin du numéro au plus (atelier le redessine ensuite, quoi qu'il arrive) */
async function prend($: EngineInterface, id: number, el: string, fin: number) {
  if ((await read($, numero))?.id !== id) return
  await update($, emprunts, l => [...l.filter(x => x.id !== el), { id: el, jusqua: fin + 2000, numero: id }])
}

/**
 * La bande est-elle partie sous le numéro ? Atelier masqué : son numéro ne
 * se voit plus, il le range. Une de ses cibles qui quitte la bande (un plan
 * vidé à la fin d'un tour, le bouton 🆕 qui n'est plus à montrer) ne le coupe
 * plus : coupé en route, il passait d'un coup de la bande à son coin. Il le
 * finit, sa copie quelques secondes à une place vide. Sans atelier (null), il
 * pose son numéro lui-même : rien à comparer.
 */
async function bandePartie($: EngineInterface, n: { cibles?: readonly { id: string }[] }) {
  if (!n.cibles?.length) return false
  if ((await read($, sceneAtelier)) === null) return false
  return (await read($, atelierMasque)) === true
}

/** Le bouton 🆕 d'atelier au repos : toujours publié, il n'y a rien à montrer tant qu'il n'est pas `a-montrer` */
const auRepos = (e: ElementBande) => e.genre === 'bouton' && e.etat !== 'a-montrer'

/** Le numéro `id` (ou celui en cours) est fini ou interrompu : il rend tout et rentre dans son coin */
async function finNumero($: EngineInterface, id?: number) {
  const n = await read($, numero)
  if (!n || (id !== undefined && n.id !== id)) return
  // son dessin effacé d'abord : son coin revient dans le même rendu (jamais deux Clawd à la fois, ni aucun)
  if (await read($, grandeScene)) await update($, grandeScene, g => (g && g.id !== n.id ? g : null))
  await update($, numero, () => null)
  numeroLance = false
  if ((await read($, emprunts)).length) await update($, emprunts, l => l.filter(x => x.numero !== n.id))
  // ce qui attendait la fin du numéro
  await suivanteScene($)
}

/**
 * De temps en temps, un numéro de lui-même : au repos à la fin d'une
 * activité, pendant que Claude travaille au hasard, jamais deux de suite.
 * Vrai s'il en joue un.
 */
async function surprise($: EngineInterface, maintenant: number) {
  const moment = auTravail ? 'travail' : 'repos'
  // au repos, pas de numéro dans la minute qui suit un de tes signes (il ne se lance pas pile quand tu écris)
  if (moment === 'repos' && maintenant - derniereActivite < 60_000) return false
  // une activité qui se joue va au bout
  if (maintenant < finActivite) return false
  // continuer la conversation coûte trop (atelier dit son bouton 🆕 « à montrer ») : il vient te le montrer, au plus toutes les 10 min
  if (maintenant - dernierRappel >= RAPPEL_MS && (await elementsBande($)).some(e => e.genre === 'bouton' && e.id === 'nouvelle' && e.etat === 'a-montrer')) {
    if (await joueNumero($, 'rappel')) {
      dernierRappel = maintenant
      return true
    }
  }
  // un nouvel APK attend (atelier dit son bouton Installer « à montrer ») : il vient te le montrer, au plus toutes les 30 min
  if (maintenant - dernierInstalle >= INSTALLE_MS && (await elementsBande($)).some(e => e.genre === 'bouton' && e.id === 'installer' && e.etat === 'a-montrer')) {
    if (await joueNumero($, 'installe')) {
      dernierInstalle = maintenant
      return true
    }
  }
  // des modifs attendent un commit depuis longtemps (atelier dit son bouton Commit « à montrer ») : il vient te le montrer,
  // en tapant du pied, au plus toutes les 20 min ; au repos seulement (pendant un tour, le bouton n'est pas dessiné) ; trois
  // fois sans suite, il n'insiste plus tant que le bouton ne s'est pas calmé (un dossier toujours en chantier)
  const aCommiter = (await elementsBande($)).some(el => el.genre === 'bouton' && el.id === 'commit' && el.etat === 'a-montrer')
  if (!aCommiter) pressesSansSuite = 0
  else if (moment === 'repos' && pressesSansSuite < 3 && maintenant - dernierPresse >= PRESSE_MS) {
    if (await joueNumero($, 'presse')) {
      dernierPresse = maintenant
      pressesSansSuite++
      return true
    }
  }
  // au repos, plus il s'ennuie, plus il vient jouer sur la bande
  if (maintenant - dernierNumero < (auTravail ? ECART_TRAVAIL : Math.min(ECART_REPOS, ecartRepos(humeur)))) return false
  if (moment === 'repos' ? maintenant < finActivite || Math.random() < 0.5 * (1 - humeur.ennui) : Math.random() > 0.05) return false
  // rien à animer (atelier masqué ou absent, ou seulement son bouton 🆕 au repos) : il ne se lance pas dans un numéro pour rien
  const els = await elementsBande($)
  const choix = els.some(e => !auRepos(e)) ? numerosJouables(moment, els, largeurBande()) : []
  return choix.length > 0 && joueNumero($, pondere(choix))
}

/** Un numéro tiré au sort, certains plus souvent que d'autres (`poids`) : le petit, qui joue avec les pastilles */
const pondere = (choix: readonly string[]) => pioche(choix.flatMap(nom => Array.from({ length: NUMEROS[nom]?.poids ?? 1 }, () => nom)))

/** Le dernier jeu de ses minis sur la bande (ms) : au plus un toutes les 3 min, pendant que leurs sous-agents travaillent */
let dernierJeuMinis = 0
const ECART_MINIS = 3 * 60_000

/**
 * Pendant que ses sous-agents travaillent, de temps en temps, ses minis
 * sortent jouer sur la bande (l'équipe, saute-mouton, la pyramide, la passe).
 * Vrai s'ils en jouent un.
 */
async function jeuDeMinis($: EngineInterface, maintenant: number) {
  if (maintenant - dernierJeuMinis < ECART_MINIS || maintenant < finActivite || Math.random() > 0.15) return false
  const choix = numerosAvecMinis(await elementsBande($), largeurBande(), (await read($, copains)).slice(0, 3).map(c => c.id))
  if (!choix.length) return false
  const joue = await joueNumero($, pondere(choix))
  // (trop lourd à dessiner : il n'y repense pas avant le prochain écart, au lieu de le refaire à chaque coup d'œil)
  if (joue || dernierRefus() === 'lourd') dernierJeuMinis = maintenant
  return joue
}

/** Ce qu'il a vu de la bande au dernier coup d'œil : l'état de chaque élément (null : pas encore regardé) */
let dejaVu: Map<string, string> | null = null
/** Sa réaction en attente (il la joue dès qu'il est libre, avant qu'elle ne soit plus de saison) */
let reaction: { nom: string; vise: string; jusqua: number } | null = null
/** Sa dernière réaction (ms) : au plus une toutes les 90 s, il ne court pas après chaque coche */
let derniereReaction = 0
const ECART_REACTION = 90_000
/** Combien de temps une réaction attend qu'il soit libre (ms) : le rapport d'un mini passe d'abord */
const ATTENTE_REACTION = 40_000

/**
 * Son coup d'œil sur la bande, à chaque tic (même en pleine activité) : ses
 * yeux se tournent vers ce qui vient de changer, et il note ce qu'il y fera
 * (la table des réactions, rangée par importance : `REACTIONS`, bande.ts).
 */
async function remarque($: EngineInterface, maintenant: number) {
  const els = await elementsBande($)
  const avant = dejaVu
  dejaVu = new Map(els.map(el => [el.id, el.etat]))
  // ce qui vient d'apparaître ou de changer (pas un bouton qui retourne au repos) : il y jette un œil
  const change = avant ? els.find(el => avant.get(el.id) !== el.etat && !(el.genre === 'bouton' && el.etat === 'repos')) : undefined
  // (son coup d'œil raté ne lui fait pas manquer la réaction qui suit)
  if (change) await jetteUnOeil($, change, maintenant).catch(() => {})
  if (avant && !reaction && maintenant - derniereReaction >= ECART_REACTION) {
    // (la table des réactions, rangée par importance : bande.ts, `REACTIONS`)
    const vue = reactionA(avant, els)
    if (vue) reaction = { nom: vue.numero, vise: vue.vise, jusqua: maintenant + ATTENTE_REACTION }
  }
}

/** Son dernier coup d'œil (ms) : au plus un toutes les 6 s, il ne roule pas des yeux à chaque pastille */
let dernierCoupDOeil = 0
/** Combien de temps ses yeux restent tournés vers ce qui a changé (ms) */
const COUP_D_OEIL_MS = 3500

/**
 * Quelque chose vient de changer sur la bande : ses yeux s'y tournent, quoi
 * qu'il soit en train de faire (sa scène continue, redessinée là où elle en
 * est), puis reviennent. À sa gauche (la bande est à sa gauche), ou au-dessus
 * de lui quand c'est plus haut que sa tête (la ligne git, la ligne 📱).
 */
async function jetteUnOeil($: EngineInterface, el: ElementBande, maintenant: number) {
  if (maintenant - dernierCoupDOeil < 6000) return
  dernierCoupDOeil = maintenant
  const jusqua = maintenant + COUP_D_OEIL_MS
  await update($, coupDOeil, () => ({ vers: el.ligne >= 2 ? 'haut' : 'gauche', jusqua }))
  $.clock.after(COUP_D_OEIL_MS + 100, () => void update($, coupDOeil, r => (r && r.jusqua <= jusqua ? null : r)).catch(() => {}))
}

/** Sa réaction en attente, jouée dès qu'il est libre (avant qu'elle ne soit plus de saison). Vrai s'il la joue. */
async function reagit($: EngineInterface, maintenant: number) {
  await remarque($, maintenant)
  if (!reaction) return false
  if (maintenant > reaction.jusqua) {
    reaction = null
    return false
  }
  if (!(await joueNumero($, reaction.nom, reaction.vise))) {
    // ce qu'il venait voir n'est plus là (ou plus comme ça) : il oublie ; occupé : il réessaiera
    if (dernierRefus() !== 'occupe') reaction = null
    return false
  }
  reaction = null
  derniereReaction = maintenant
  return true
}

/**
 * De temps en temps pendant ses cartons, il en fait autre chose : il en ouvre
 * un, en joue comme d'un tambour, monte dessus… (`JEUX_CARTONS`), là où il en
 * est de son déménagement, qui reprend ensuite. Seulement quand on voit son
 * déménagement, et après une bonne minute de déménagement dans le tour (un
 * tour court reste à ses cartons ; un jeu n'arrive pas pile quand une
 * commande commence). Vrai s'il en joue un.
 */
async function jeuDeCartons($: EngineInterface, maintenant: number) {
  // (pas en chemin vers ses cartons : joué sur place, il sauterait au bout de son trajet)
  if (boulotDepuis === null || enRetour(maintenant) || boulotEnCours(maintenant) < BOULOT_AVANT_JEU) return false
  if (maintenant - dernierJeuCartons < ECART_CARTONS || Math.random() >= JEU_CARTONS_P) return false
  const jeu = autreQue(JEUX_CARTONS, jeuCartonsAvant)
  // maintenant ou jamais : s'il devait attendre son tour (une action vient de commencer), il tomberait au lieu de se
  // jouer en retard, hors de propos (sa fraîcheur : 0)
  if ((await scene($, jeu, dureeScene(jeu) * 1000, false, 0)) === null) return false
  jeuCartonsAvant = jeu
  dernierJeuCartons = maintenant
  return true
}

// ------------------------------------------------- réactions aux commandes

const BUILD = /^(?:\S*gradlew\S*\s+.*\b(assemble|bundle|build)\w*|flutter\s+build|\S*release\.ps1|cargo\s+build|npm\s+run\s+build|go\s+build)/i
const TESTS = /^(?:\S*gradlew\S*\s+.*\btest\w*|flutter\s+test|pytest|npm\s+(run\s+)?test|\S+\s+plugin\s+test|cargo\s+test|go\s+test)/i
/**
 * Les morceaux d'une commande (`cd x && ./gradlew build | tail`), chacun sans
 * ses variables d'environnement ni son lanceur (`npx`, `uv run`, `python -m`,
 * `pwsh -File`…) : une commande ne compte que là où un morceau commence.
 */
function morceaux(cmd: string): string[] {
  return cmd.split(/&&|\|\||;|\||\r?\n/).map(m =>
    m
      .trim()
      .replace(/^(\w+=\S*\s+)+/, '')
      .replace(/^(npx|bunx|uv\s+run|poetry\s+run|py(thon3?)?\s+-m|(powershell|pwsh)(\.exe)?(\s+-(ExecutionPolicy|ep)\s+\S+|\s+-\w+)*|&)\s+/i, '')
      // un chemin entre guillemets (souvent avec des espaces, sous Windows) : son dernier nom suffit
      .replace(/^"([^"]*)"/, (_, c: string) => c.split(/[\\/]/).pop() ?? c),
  )
}
/** La commande lance-t-elle ce genre d'outil (au début d'un de ses morceaux) ? */
const lance = (re: RegExp, cmd: string) => morceaux(cmd).some(m => re.test(m))
/** Un `git push`, un `git commit` (avec ou sans `-C dossier`), une installation sur le téléphone : au début d'un morceau */
const PUSH = /^git(\s+-C\s+("[^"]*"|\S+))?\s+push\b/i
const PULL = /^git(\s+-C\s+("[^"]*"|\S+))?\s+pull\b/i
const COMMIT = /^git(\s+-C\s+("[^"]*"|\S+))?\s+commit\b/i
/** Une branche nouvelle : `git checkout -b`, `git switch -c` (ou leurs majuscules, d'autres options avant), `git branch <nom>` seul n'y bascule pas */
const BRANCHE = /^git(\s+-C\s+("[^"]*"|\S+)|\s+-c\s+\S+)*\s+(checkout(\s+-[a-zA-Z]+)*\s+-[bB]|switch(\s+-[a-zA-Z]+)*\s+(-[cC]|--create|--force-create))/
/** Un pull a ramené quelque chose (avance rapide, fusion, rebase) : ce que git en dit */
const ARRIVEE = /Fast-forward|Updating [0-9a-f]{7,}\.\.[0-9a-f]{7,}|Merge made by|Successfully rebased|\d+ files? changed/
const INSTALL_TEL = /^\S*adb(\.exe)?\b.*\sinstall(-multiple)?\b/i
/** Une commande git qui fusionne (merge, rebase, pull, cherry-pick, revert, am, stash pop ou apply) : elle peut tomber sur un conflit */
const FUSION = /^git(\s+-C\s+("[^"]*"|\S+))?\s+(merge|rebase|pull|cherry-pick|revert|am|stash\s+(pop|apply))\b/i
/** Sa sortie annonce un conflit */
const SORTIE_CONFLIT = /^CONFLICT \(|Automatic merge failed|^error: could not apply [0-9a-f]{7,}/m
/** On en sort : un commit, ou la fusion qui continue, saute ou abandonne */
const SORTIE_DE_CONFLIT = /^git(\s+-C\s+("[^"]*"|\S+))?\s+(commit\b|(merge|rebase|cherry-pick|revert|am)\s+--(continue|abort|skip|quit)\b)/i
/** Un conflit oublié (résolu hors de Claude) ne le soulage plus au bout d'un moment */
const CONFLIT_OUBLIE_MS = 3 * 60 * 60_000
/** Depuis quand un conflit git attend d'être résolu, s'il y en a un */
let conflitDepuis: number | null = null
/** La sortie d'un build ou de tests qui dit qu'ils ont échoué, même quand le code de sortie ne le dit pas (`| tail`) */
const SORTIE_ECHEC = /BUILD FAILED|FAILURE: Build failed|\b[1-9]\d* (failed|failing)\b|\bTests? failed\b|Some tests failed|npm ERR!|error: could not compile/i
const DEPENDANCES =
  /^(?:(npm|pnpm|bun)\s+(install|i|ci|add)\b|yarn(\s+(install|add)\b|\s*$)|(flutter|dart)\s+pub\s+(get|add|upgrade)\b|pip3?\s+install\b|uv\s+(sync|add|pip\s+install)\b|poetry\s+(install|add)\b)/i
/** Les scènes des commandes qui durent : une demande de permission ne les remplace pas */
const LONGUES: readonly ClawdAnim[] = ['build', 'tests', 'deballe', 'push', 'tel']
/** Ses grands moments : une loupe ou un crayon ne les interrompt pas */
const EMOTIONS: readonly ClawdAnim[] = ['decourage', 'delivrance']

/** Builds et tests ratés d'affilée : une réussite remet le compteur à zéro. */
let echecsDaffilee = 0

/**
 * Un build ou des tests viennent de finir. Ça casse : triste la première
 * fois, inquiet la deuxième (il se gratte la tête), découragé à partir de la
 * troisième. Ça passe : la fête, et après une série d'échecs, la délivrance.
 */
async function verdict($: EngineInterface, ok: boolean) {
  if (ok) {
    const serie = echecsDaffilee
    echecsDaffilee = 0
    // (sa conscience : son inquiétude s'en va ; après une série d'échecs, il en est fier un bon moment)
    ilRessent({ quoi: serie >= 2 ? 'delivrance' : 'reussite' }, await $.clock.now())
    // une série d'échecs enfin passée ; ou la galère du jour (vécue dans une autre session) que cette réussite résout
    if (serie >= 2 || (await galereDuJour($))) await retiens($, 'delivrance')
    if (serie >= 2) void compte($, v => ({ ...v, delivrances: v.delivrances + 1, pireSerie: Math.max(v.pireSerie, serie) }))
    return serie >= 2 ? scene($, 'delivrance', dureeScene('delivrance') * 1000) : scene($, 'fete', 6000)
  }
  echecsDaffilee++
  ilRessent({ quoi: 'echec', serie: echecsDaffilee }, await $.clock.now())
  if (echecsDaffilee >= 3) {
    await retiens($, 'galere')
    return scene($, 'decourage', dureeScene('decourage') * 1000)
  }
  return echecsDaffilee === 2 ? scene($, 'gratte', 5000) : scene($, 'triste', 7000)
}

// ------------------------------------------------------ sa mémoire

/** Les moments forts d'une journée, du plus marquant au moins marquant : il retient le plus fort */
const MOMENTS = ['delivrance', 'galere', 'push'] as const
type Moment = (typeof MOMENTS)[number]
type Souvenir = { jour: string; quoi: Moment; quand: number }
const estSouvenir = (s: unknown): s is Souvenir =>
  typeof s === 'object' && s !== null && typeof (s as Souvenir).jour === 'string' && (MOMENTS as readonly unknown[]).includes((s as Souvenir).quoi) && typeof (s as Souvenir).quand === 'number'
/** Au-delà, un souvenir s'efface sans qu'il y repense (tu n'es pas venu depuis plusieurs jours) */
const OUBLI_MS = 4 * 86_400_000

/**
 * Il retient le moment fort de sa journée (gardé d'une session à l'autre) :
 * une délivrance (une série d'échecs enfin passée) l'emporte sur une galère
 * (elle est résolue), qui l'emporte sur un push réussi.
 */
async function retiens($: EngineInterface, quoi: Moment) {
  try {
    const quand = await $.clock.now()
    const jour = journee(quand)
    const s = await $.store.get('souvenir')
    if (estSouvenir(s) && s.jour === jour && MOMENTS.indexOf(s.quoi) <= MOMENTS.indexOf(quoi)) return
    await $.store.set('souvenir', { jour, quoi, quand })
  } catch {
    // sans stockage, il oublie : rien de grave
  }
}

/** Le moment fort d'aujourd'hui est-il une galère pas encore résolue ? */
async function galereDuJour($: EngineInterface) {
  try {
    const s = await $.store.get('souvenir')
    return estSouvenir(s) && s.quoi === 'galere' && s.jour === journee(await $.clock.now())
  } catch {
    return false
  }
}

/**
 * Le premier signe de vie d'une nouvelle journée : il se souvient du moment
 * fort de la veille (ou d'avant, s'il n'est pas trop vieux), une fois, après
 * son réveil : le trophée d'une victoire, ou l'orage d'une galère pas finie
 * (il serre les poings : aujourd'hui, ça va passer).
 */
async function seSouvient($: EngineInterface, maintenant: number) {
  const s = await $.store.get('souvenir').catch(() => null)
  if (!estSouvenir(s) || s.jour === journee(maintenant)) return
  await $.store.set('souvenir', null).catch(() => {})
  if (maintenant - s.quand > OUBLI_MS) return
  const anim = s.quoi === 'galere' ? 'revanche' : 'souvenir'
  // (il attend la fin de son réveil, plus long que la patience d'une scène ordinaire)
  await scene($, anim, 5000, false, 60_000)
}

/** Une petite réaction (loupe, crayon), sauf s'il vit un grand moment. */
async function petiteScene($: EngineInterface, anim: ClawdAnim, ms: number) {
  const p = await read($, passage)
  if (p && EMOTIONS.includes(p.anim)) return
  // au travail, il finit son activité : pas de loupe ni de crayon par-dessus
  if (auTravail && (await read($, activite)) !== null && (await $.clock.now()) < finActivite) return
  await scene($, anim, ms)
}

/** La scène qui dure tant qu'une commande dure, s'il y en a une : et la durée qu'elle lui donne */
function sceneDe(cmd: string): { anim: ClawdAnim; ms: number } | null {
  if (lance(BUILD, cmd)) return { anim: 'build', ms: LONG }
  if (lance(TESTS, cmd)) return { anim: 'tests', ms: LONG }
  if (lance(PUSH, cmd)) return { anim: 'push', ms: LONG }
  if (lance(INSTALL_TEL, cmd)) return { anim: 'tel', ms: LONG }
  if (lance(DEPENDANCES, cmd)) return { anim: 'deballe', ms: LONG }
  return null
}

async function avantShell($: EngineInterface, cmd: string) {
  const s = sceneDe(cmd)
  if (s) await scene($, s.anim, s.ms)
}

/** L'action qu'il attendait est faite (ou refusée) : il baisse la patte. */
/** Les actions qui attendent ta permission, une par demande (outil + commande ou fichier) */
const permissions: string[] = []
const clePermission = (outil: string, entree: unknown) => {
  const champs = (entree ?? {}) as { command?: unknown; file_path?: unknown; url?: unknown }
  return `${outil}|${String(champs.command ?? champs.file_path ?? champs.url ?? '')}`
}

/** Une action est finie : si c'était une de celles qui attendaient, elle ne l'attend plus ; la patte se baisse quand plus aucune n'attend */
async function finAttente($: EngineInterface, cle?: string) {
  if (cle !== undefined) {
    const i = permissions.indexOf(cle)
    if (i >= 0) permissions.splice(i, 1)
    // une autre action attend toujours ta réponse : la patte reste levée
    if (permissions.length) return
  } else permissions.length = 0
  await arrete($, a => a === 'attend')
}

/** Sa commande est finie (ou a planté) : sa scène s'arrête, et elle seule */
async function finDeCommande($: EngineInterface, cmd: string) {
  const s = sceneDe(cmd)
  if (s) await arrete($, a => a === s.anim)
}

async function apresShell($: EngineInterface, cmd: string, r: ToolCallResult) {
  // la commande est finie : sa scène (build, tests…) aussi, pas celle d'une autre commande ; elle reste affichée
  // jusqu'à ce que son verdict la remplace (sinon une image de ses cartons s'intercalait entre les deux)
  const s = sceneDe(cmd)
  const affichee = s ? await arrete($, a => a === s.anim, true) : null
  try {
    return await verdictDe($, cmd, r)
  } finally {
    await efface($, affichee)
  }
}

/** Ce qu'il dit d'une commande finie : l'alerte d'un refus, sa cachette d'un conflit, la fête ou la tristesse… */
async function verdictDe($: EngineInterface, cmd: string, r: ToolCallResult) {
  if (r.deny !== undefined) return scene($, 'alerte', 5000)
  // interrompue (Échap) : ce n'est ni une réussite ni un échec, pas de verdict
  if (r.isError === true && /interrupt|aborted/i.test(r.text ?? '')) return
  const ok = r.isError !== true
  // un conflit git : il se cache derrière un carton tant que ça dure (dans ce tour) ;
  // résolu (un commit, une fusion qui continue ou qu'on abandonne), il ressort soulagé
  const maintenant = await $.clock.now()
  if (conflitDepuis !== null && maintenant - conflitDepuis > CONFLIT_OUBLIE_MS) conflitDepuis = null
  if (lance(FUSION, cmd) && SORTIE_CONFLIT.test(r.text ?? '')) {
    conflitDepuis = maintenant
    return scene($, 'cache', LONG)
  }
  if (conflitDepuis !== null && ok && lance(SORTIE_DE_CONFLIT, cmd)) {
    conflitDepuis = null
    await arrete($, a => a === 'cache')
    return scene($, 'soulage', dureeScene('soulage') * 1000)
  }
  // passée dans un `| tail`, une commande ratée sort en 0 : sa sortie le dit
  if (lance(BUILD, cmd) || lance(TESTS, cmd)) return verdict($, ok && !SORTIE_ECHEC.test(r.text ?? ''))
  // un push réussi (son avion en papier est parti pendant le push : sa scène `push`) : la fête
  if (lance(PUSH, cmd)) {
    if (!ok) return scene($, 'triste', 7000)
    await retiens($, 'push')
    ilRessent({ quoi: 'push' }, await $.clock.now())
    const jour = journee(await $.clock.now())
    void compte($, v => ({ ...v, pushs: { jour, n: v.pushs.jour === jour ? v.pushs.n + 1 : 1 } }))
    return scene($, 'fete', 6000)
  }
  // un pull réussi (sans conflit : vu plus haut) : les nouveautés de GitHub arrivent en colis, il l'ouvre ; rien de neuf, rien
  if (lance(PULL, cmd)) {
    if (!ok) return scene($, 'triste', 6000)
    // (seulement quand git dit que quelque chose est arrivé : un pull silencieux, déjà à jour ou raté derrière un `| tail`
    // n'apporte pas de colis)
    return ARRIVEE.test(r.text ?? '') ? scene($, 'livraison', 4400) : undefined
  }
  // une branche nouvelle : il plante son drapeau
  if (lance(BRANCHE, cmd) && ok) return scene($, 'drapeau', 4200)
  if (lance(INSTALL_TEL, cmd)) {
    return ok && /Success/.test(r.text ?? '') ? scene($, 'fete', 5000) : scene($, 'triste', 6000)
  }
  if (lance(COMMIT, cmd) && ok) {
    // à Halloween, chaque commit réussi lui fait lâcher un bonbon
    return deguisementDu(await $.clock.now()) === 'citrouille' ? scene($, 'bonbon', BONBON_S * 1000) : scene($, 'ecoute', 2500)
  }
  if (!ok) return scene($, 'surpris', 3000)
}

/** Le mini-Clawd du sous-agent `agentId` change d'occupation (sans redessin inutile). */
async function copainFait($: EngineInterface, agentId: string, fait: ClawdCopain['fait']) {
  const equipe = await read($, copains)
  if (!equipe.some(c => c.id === agentId && c.fait !== fait)) return
  await update($, copains, l => l.map(c => (c.id === agentId ? { ...c, fait } : c)))
}

async function shell($: EngineInterface, cmd: string, agentId: string | undefined, go: () => Promise<ToolCallResult>) {
  // un tour que tu n'as pas lancé, pendant qu'il dort : il ne se réveille pas, et ne mime rien
  if (!tourDeToi && (await read($, dort))) return go()
  if (tourDeToi) await reveil($)
  // une commande d'un sous-agent : c'est son mini-Clawd qui s'y colle
  if (agentId) {
    await copainFait($, agentId, lance(BUILD, cmd) || lance(TESTS, cmd) ? 'build' : 'marche')
    return go()
  }
  if (tourDeToi) travaille(derniereActivite)
  await avantShell($, cmd)
  let r: ToolCallResult
  try {
    r = await go()
  } catch (err) {
    // une commande qui plante ou qu'on interrompt : sa scène ne reste pas
    await finDeCommande($, cmd).catch(() => {})
    throw err
  }
  // lancée en arrière-plan (ou passée en arrière-plan) : elle tourne encore, pas de verdict ; sa scène s'arrête avec le tour
  const res = (r as { result?: { backgroundTaskId?: unknown } }).result
  if (res?.backgroundTaskId !== undefined) return r
  await apresShell($, cmd, r).catch(() => {})
  return r
}

/**
 * Ce que tu fais de ses scènes, pour qui veut l'écouter (un module qui
 * enveloppe celui-ci, comme une version perso qui en tient un journal) : une
 * caresse (♥) ou un zap (🎲), avec la scène qu'il jouait.
 */
export const gestes: { ecoute?: (geste: 'caresse' | 'zappe', anim: ClawdAnim) => void } = {}

/** Prévient qui écoute, sans jamais gêner le bouton. */
function geste(g: 'caresse' | 'zappe', anim: ClawdAnim) {
  try {
    gestes.ecoute?.(g, anim)
  } catch {
    // l'écoute est en option
  }
}

// ------------------------------------------------------------------ hooks

// Depuis Claude Code 2.1.325, l'app dessine une rangée par mod et les empile : son coin, seul dans la sienne,
// tombait sous les lignes d'atelier (la bande doublait de hauteur). Il se dessine donc aussi dans la rangée
// d'atelier, à droite de ses lignes comme avant (atelier pose ce qui vient d'en dessous à sa droite, et s'il est
// au-dessus, ce sont ses lignes qui passent à gauche), et sa propre rangée s'efface dès qu'il y a sa place. Sans
// atelier, il garde la sienne. Deux crochets (le sien, celui de la rangée d'atelier) plutôt qu'un filtre à deux
// noms : un moteur d'avant 2.1.325, sans rangées (le contrôle du matin), ne reconnaît que le premier.
/**
 * Son thème sur toute l'app (theme.ts : son terracotta, des gris chauds), posé
 * à l'ouverture d'une session sauf si tu l'as retiré (/clawd thème). Un moteur
 * sans thèmes, ou une surface qui n'en peint pas : rien ne change.
 */
async function poseTheme($: EngineInterface, pourquoi = 'ouverture') {
  let resultat: string
  try {
    if ((await $.store.get('theme')) === false) resultat = 'retiré par toi'
    else {
      const r = await $.theme.set(THEME_CLAWD)
      resultat = r.isDrawn ? 'posé, une app qui dessine les thèmes est là' : `posé, mais rien ne le dessine : ${r.reason}`
    }
  } catch (erreur) {
    resultat = `refusé : ${String(erreur).slice(0, 300)}`
  }
  // (pour /clawd thème ? : ce que l'app a répondu, et quand)
  dernierTheme = { quand: await $.clock.now(), pourquoi, resultat }
}
/** La dernière pose de son thème et ce que l'app en a dit */
let dernierTheme: { quand: number; pourquoi: string; resultat: string } | null = null

/** /clawd thème ? : où en est son thème (pour comprendre une app qui ne le montre pas) */
async function etatTheme($: EngineInterface) {
  const surfaces = await $.session.surfaces().catch(() => [] as readonly string[])
  const t = dernierTheme
  return [
    `🎨 Surfaces attachées : ${surfaces.length ? surfaces.join(', ') : 'aucune'}.`,
    t ? `🎨 Dernière pose (${t.pourquoi}, ${new Date(t.quand).toLocaleTimeString('fr-FR')}) : ${t.resultat}.` : '🎨 Pas encore posé dans cette session.',
  ].join('\n')
}

/** /clawd thème : son thème retiré de l'app, ou remis (ton choix est gardé d'une session à l'autre) */
export async function basculeTheme($: EngineInterface, args = '') {
  if (/\?|[ée]tat/.test(args)) return etatTheme($)
  try {
    const retire = (await $.store.get('theme')) === false
    await $.store.set('theme', retire)
    if (retire) await $.theme.set(THEME_CLAWD)
    else await $.theme.clear()
    return retire ? '🎨 Son thème est remis sur l’app.' : '🎨 Son thème est retiré : l’app reprend le sien. /clawd thème le remet.'
  } catch {
    return '🎨 Pas de thème ici : cette version de l’app n’en dessine pas.'
  }
}

async function bandeDe($: EngineInterface, e: RenderInput<'AbovePrompt'>, next: (e: RenderInput<'AbovePrompt'>) => Promise<RenderElement>): Promise<RenderElement> {
  if (e.plugin === 'atelier') chezAtelier = true
  else if (chezAtelier) return next(e)
  dessine = true
  sondage = e.props.hasSurvey === true
  if (e.props.hasSurvey) {
    // son dessin n'est plus affiché : le prochain repart d'où en est le déménagement
    dessinAffiche = null
    minisAffiches = null
    return next(e)
  }
  // Claude au travail : ses numéros s'y font plus rares ; hors desktop, pas de grande scène
  auTravail = e.props.isWorking === true
  bureau = e.surface === 'desktop'
  colonnes = e.props.bodyColumns
  const dessous = await next(e)
  const p = await read($, passage)
  const a = await read($, activite)
  const endormi = await read($, dort)
  const épuisé = await read($, fatigue)
  const equipe = await read($, copains)

  // ce qu'il fait en fond ; des sous-agents tournent : il dirige le chantier
  // (et ne s'endort pas)
  // une activité commencée va au bout, même si Claude se met au travail : ses cartons ensuite
  const enActivite = a !== null && (await $.clock.now()) < finActivite
  const fond: ClawdAnim =
    // (une activité commencée passe même avant l'arrivée de son équipe ; une activité finie ne se rejoue jamais : il se balade)
    enActivite ? a.anim : equipe.length >= SIFFLE_DES ? 'sifflet' : equipe.length > 0 ? 'chef' : endormi ? 'dodo' : e.props.isWorking ? 'boulot' : épuisé ? 'fatigue' : 'balade'
  // au travail, une petite réaction s'affiche en bulle au-dessus de sa tête :
  // il continue sa scène au lieu de s'interrompre (les grosses gardent la leur)
  const bulle: Bulle | null =
    p && (fond === 'boulot' || fond === 'chef' || fond === 'sifflet') && (EN_BULLE as readonly ClawdAnim[]).includes(p.anim) ? (p.anim as Bulle) : null
  const anim: ClawdAnim = bulle ? fond : (p?.anim ?? fond)
  const couleur = teinte((await read($, modele)) ?? (await $.session.model().catch(() => null)))
  // chaque mini dans la teinte du modèle de son sous-agent
  const minis = equipe.map(c => ({ fait: c.fait, couleur: teinteConnue(c.modele) }))
  const maintenant = await $.clock.now()
  const deguise = deguisementDu(maintenant)
  // sa tenue : son déguisement du jour, sa visière, sa sueur, son insigne ; ses minis n'ont que le déguisement et la visière
  const porte = await tenueSession($)
  // son coup d'œil vers ce qui vient de changer sur la bande (ses minis tournent la tête avec lui)
  const oeil = await read($, coupDOeil)
  const regard = oeil && maintenant < oeil.jusqua ? oeil.vers : undefined
  const tenue = tenueDe({ ...porte, deguise, ...(regard ? { regard } : {}) })
  const tenueMinis = tenueDe({ deguise, visiere: porte.visiere, ...(regard ? { regard } : {}) })
  const nv = await read($, niveau)
  // un numéro sur toute la bande : son coin reste vide pendant ce temps (n'y restent que ses cartons quand il l'a lancé
  // en plein déménagement : il revient les reprendre là où il les a laissés)
  const n = await read($, numero)
  // (et seulement une fois le dessin de son numéro posé : son numéro et son dessin s'écrivent l'un après l'autre, et un
  // rendu entre les deux le faisait disparaître un instant au départ, ou apparaître en double à la fin)
  const enNumero = n !== null && maintenant < n.fin && e.surface === 'desktop' && (await read($, grandeScene))?.id === n.id
  // son déménagement n'avance que quand on le voit : une scène ou un numéro qui l'interrompt le met en pause ; un
  // nouveau tour le fait repartir du début de sa boucle (où il en était juste avant : `faitAvant`)
  const faitAvant = boulotEnCours(maintenant)
  const tourAvant = boulotTour
  reprise(enNumero || numeroLance ? null : anim, maintenant)
  const repart = anim === 'boulot' && boulotTour !== tourAvant
  // une scène qui interrompt son déménagement se joue là où il en était, au milieu de ses cartons (il ne saute plus à
  // son coin, puis de nouveau au milieu en reprenant) ; commencée là, elle y reste jusqu'au bout
  const passee = p !== null && anim === p.anim && anim !== 'boulot'
  const surPlace = enNumero || !passee
    ? null
    : placeDuPassage?.id === p.id
      ? placeDuPassage.place
      : fond === 'boulot' && !estChoregraphie(anim)
        ? boulotEnPlace(maintenant)
        : null
  // (au plus près de là où il était, là où elle tient tout entière dans sa toile : il y va à pied, ses cartons restent)
  const enPlace = surPlace ? { ...surPlace, x: placeJouable(anim, surPlace.x) } : null
  if (!enNumero) placeDuPassage = passee && enPlace ? { id: p.id, place: enPlace } : null
  // ses minis ont leur propre dessin (hors chorégraphie et rapport) : un sous-agent qui change d'outil ne recrée pas le sien
  const aPart = minisAPart(anim)
  if (anim === 'rapport' && p) {
    if (minisDuRapport?.id !== p.id) minisDuRapport = { id: p.id, minis }
  } else minisDuRapport = null
  const minisDedans = aPart ? [] : (minisDuRapport?.minis ?? minis)
  // quand il se déplace (ses cartons), pas de bulle : dessinée dans son image, elle la refaisait à chaque outil (à
  // son arrivée puis à son départ), et l'app redémarre une image neuve en retard : il s'arrêtait et sautait d'un côté à
  // l'autre ; dessinée à part, elle ne le suivrait pas. Sa scène suffit à dire qu'il travaille
  const bulleVisible = bulle !== null && !bulleDedans(anim)
  // (une scène qui recommence, la même deux fois de suite, repart de son début : son passage fait partie de la clé)
  const cle = `${anim}|${couleur.O}|${JSON.stringify(minisDedans)}|${anim === 'rapport' ? JSON.stringify(rapportEnCours) : ''}|${tenue ? JSON.stringify(tenue) : ''}|${enPlace ? enPlace.x : ''}|${passee ? p.id : ''}`
  // le mouchard des dessins (pour /clawd voit) : quand, quelle scène, et pourquoi son image a été refaite
  const avant = dessinAffiche?.cle
  notesDessins.push({ t: maintenant, anim, refaite: !enNumero && avant !== cle ? (avant === undefined ? 'premier dessin' : pourquoiRefaite(avant, cle)) : null, surface: e.surface })
  if (notesDessins.length > 20) notesDessins.shift()
  if (enNumero) dessinAffiche = null
  // seule sa tenue (visière, sueur, insigne) ou sa couleur a changé : la même scène, redessinée là où elle en est (elle
  // ne repart pas du début, il ne rentre pas chez lui)
  else if (avant !== cle && dessinAffiche && memeScene(avant!, cle)) dessinAffiche = { ...dessinAffiche, cle }
  else if (avant !== cle) {
    // jamais il ne saute d'une scène à l'autre : de là où il est (où la scène coupée l'a laissé, ou son numéro, qu'il a
    // fini là où il l'avait commencé), il marche jusqu'au départ de la suivante pendant que ce qu'il laisse s'efface
    const ici = lieuNumero ?? lieuActuel(maintenant, faitAvant)
    lieuNumero = null
    // (sur place, ou son déménagement qui reprend : ses cartons restent)
    const garde = enPlace !== null || (anim === 'boulot' && !repart)
    const vers = enPlace ? enPlace.x : anim === 'boulot' ? etatBoulot(boulotEnCours(maintenant)).x : etatScene(anim, 0).x
    let rentre: EnPlace | undefined
    if (ici && (Math.abs(ici.x - vers) > 0.5 || (ici.decor !== '' && !garde))) {
      // (déjà en route vers là : il continue ; ses cartons gardés restent posés pendant qu'il marche)
      if (!(retourChez && enRetour(maintenant) && Math.abs(retourChez.vers - vers) < 0.5)) retourChez = { etat: { x: ici.x, decor: ici.decor, ...(garde ? { garde: true } : {}) }, vers, debut: maintenant }
      rentre = { ...retourChez!.etat, rentre: true, vers, avance: +((maintenant - retourChez!.debut) / 1000).toFixed(2) }
    }
    const reste = rentre ? Math.max(0, dureeTrajet(retourChez!) - rentre.avance!) : 0
    // son déménagement ne compte qu'une fois qu'il y est (à la fin du trajet, même repris en route : sa clé a changé)
    if (anim === 'boulot' && reste > 0) boulotAttente = Math.max(0, maintenant - (boulotDepuis ?? maintenant)) + reste * 1000
    // son déménagement laissé là (la fin du tour, son équipe qui arrive) : le prochain repartira du début de sa boucle
    if ((coinVu?.anim === 'boulot' || coinVu?.enPlace) && anim !== 'boulot' && !enPlace) boulotTour = -1
    dessinAffiche = { cle, depuis: maintenant, ...(rentre ? { rentre } : {}) }
    coinVu = { anim, depuis: maintenant, decale: reste, enPlace, passage: passee }
  }
  const rentre = dessinAffiche?.rentre ?? null
  // où en est sa scène (s), recalé à chaque rendu : l'app recrée son image quand la bande change, et une image neuve
  // repartait du début (ou d'un instant figé : il ne faisait plus que regarder ses cartons tomber). Son déménagement a
  // son propre compte (il le reprend là où il l'a laissé) ; les autres scènes comptent depuis qu'elles se jouent
  // (précédée de son trajet, sa scène suit l'horloge de son image : la sienne part à son arrivée)
  const deja = anim === 'boulot' && !rentre ? boulotEnCours(maintenant) : dessinAffiche ? (maintenant - dessinAffiche.depuis) / 1000 : 0
  // le dessin de ses minis : refait seulement quand eux ou sa scène changent, recalé sur la même horloge (celle de sa
  // scène, qui attend la fin de son retour chez lui)
  const dejaMinis = rentre ? Math.max(0, deja - (dureeRetour(rentre.x, rentre.vers) - (rentre.avance ?? 0))) : deja
  const cleMinis = `${cle}|${JSON.stringify(minis)}`
  if (enNumero || !aPart || !minis.length) minisAffiches = null
  else if (minisAffiches?.cle !== cleMinis) minisAffiches = { cle: cleMinis, source: svgMinis(anim, minis, couleur, 0, tenueMinis) }
  // son dessin : atelier le pose par-dessus toute la bande ; quand atelier ne dessine rien, c'est à lui
  const gs = enNumero ? await read($, grandeScene) : null
  const atelierPose = enNumero && (await read($, sceneAtelier)) !== null
  // pendant son numéro, ce qui était posé autour de lui (ses cartons) l'attend dans son coin, à sa place
  const coin = enNumero && lieuNumero?.decor ? svgDecor(lieuNumero.decor) : COIN_VIDE
  // la bulle part d'où en est sa scène quand elle apparaît (son dessin ne change plus ensuite : elle ne ressurgit pas)
  if (!bulle || !p) bulleVue = null
  else if (bulleVue?.id !== p.id) bulleVue = { id: p.id, deja }

  const caresser = async () => {
    geste('caresse', anim)
    const n = (await update($, caresses, c => c + 1)) ?? 0
    await $.store.set('caresses', n)
    void compte($, v => v)
    await reveil($)
    humeur = vecu(humeur, 'caresse')
    // (vexé, ta caresse le lui fait oublier)
    ilRessent({ quoi: 'caresse' }, await $.clock.now())
    // ta caresse passe tout de suite : il arrête ce qu'il fait (même un cœur d'avant)
    await joueGeste($, 'coeur', 3000)
  }
  // ton bouton 🕺 : il danse tout de suite, comme le ♥ ; une autre danse à chaque clic, sans attendre la fin de la première
  const danse = async () => {
    await reveil($)
    const choix = DANSES.filter(d => d !== derniereDanse && d !== derniereScene && d !== a?.anim)
    const d = pioche(choix)
    derniereDanse = d
    derniereScene = d
    humeur = vecu(humeur, 'reussite')
    esprit = comble(esprit, d)
    await joueGeste($, d, Math.min(10_000, dureeScene(d) * 1000))
  }
  const occupeToi = async () => {
    geste('zappe', anim)
    await finNumero($)
    await reveil($)
    await coupeScenes($)
    // trois fois de suite : il se vexe (et boude tout de suite) ; sinon, une autre activité, sans y penser d'abord
    ilRessent({ quoi: 'zappe' }, await $.clock.now())
    const tire = tirage(await $.clock.now())
    const prochaine = tire.puis ? { anim: tire.puis } : tire
    // un état de fond a repris (un build, une question) : l'activité passe quand même tout de suite, devant lui, le temps
    // d'une danse au plus (cachée dessous, tu n'aurais rien vu) ; il reprend après, puisqu'il t'informe
    if (enScene && sansFin(enScene.ms)) {
      esprit = comble(esprit, prochaine.anim)
      await joueGeste($, prochaine.anim, Math.min(10_000, dureeScene(prochaine.anim) * 1000))
      return
    }
    await occupe($, prochaine)
  }

  // Ce que les autres dessinent (le bandeau d'atelier…) prend toute la
  // largeur ; Clawd se tient à droite, posé sur le bord du bas.
  const { Box, Button } = $.ui.resolve(e)
  // son mot de la nuit, pas encore lu : une bulle au-dessus de lui ; un clic le montre
  const mot = await read($, motNonLu)
  const lireMot = async () => {
    // en entier, dans sa carte (ses mots) : un toast le couperait
    await motLu($)
    await montreCarte($, 'mots').catch(() => {})
  }
  // (sur le bureau, sa bulle de parole en pixel art flotte dans son propre dessin : un bouton ne s'anime pas ; le bouton,
  // sans dessin, est posé dessus pour la lire ; au terminal, l'emoji)
  const SvgMot = e.surface === 'desktop' ? $.ui.resolve(e).Svg : null
  const bureauMot = mot !== null && SvgMot !== null
  const dessinMot = bureauMot && SvgMot && (
    <Box key="mot-dessin" position="absolute" top={0} left={0}>
      <SvgMot source={svgMot()} alt="Son mot de la nuit, à lire" width={TAILLE.largeur} height={TAILLE.hauteur} />
    </Box>
  )
  const bulleMot = mot && (
    <Box key="mot" position="absolute" top={0} right={0}>
      <Button key="lire-mot" label={bureauMot ? '\u2800\u2800' : '💬'} plain onPress={lireMot} />
    </Box>
  )
  // son niveau, au survol : sa carte (son grade, son expérience, ses performances, ses qualités, ses hauts faits) ;
  // un second clic la range
  const montreNiveau = async () => {
    await montreCarte($, 'carte', true).catch(() => {})
  }
  // son 💭 : ce qu'il pense, là, en une phrase
  const ditSaPensee = async () => {
    try {
      $.ui.toast(`💭 ${await saPensee($)}`, { timeoutMs: 8000 })
    } catch {
      // pas de toast ici : sa pensée reste dans /clawd et sa carte
    }
  }
  // sa carte, posée dans sa bande là où l'app n'ouvre pas de panneau : au-dessus de ce que les autres dessinent
  const carteBande = (await read($, carteOuverte))?.enBande ? await vueCarte($, e, Math.max(24, e.props.bodyColumns - 18), true) : null
  const boutons = (
    <Box position="absolute" top={0} left={0} display="none" hover={{ display: 'flex' }} flexDirection="row">
      <Button key="caresse" label="♥" plain onPress={caresser} />
      <Button key="occupe" label="🎲" plain onPress={occupeToi} />
      <Button key="danse" label="🕺" plain onPress={danse} />
      <Button key="niveau" label={`⭐${nv}`} plain onPress={montreNiveau} />
      <Button key="pense" label="💭" plain onPress={ditSaPensee} />
    </Box>
  )

  if (e.surface === 'desktop') {
    const { Svg } = $.ui.resolve(e)
    return (
      <Box flexDirection="row" alignItems="flex-end">
        <Box flexDirection="column" flexGrow={1}>
          {carteBande}
          {dessous}
        </Box>
        <Box key="clawd" flexShrink={0}>
          <Svg
            source={enNumero ? coin : svgScene(anim, minisDedans, deja, couleur, anim === 'rapport' ? (rapportEnCours ?? undefined) : undefined, undefined, tenue, rentre ?? enPlace ?? undefined)}
            alt={`Clawd : ${anim}${equipe.length ? ` (+${equipe.length} copains)` : ''}`}
            width={TAILLE.largeur}
            height={TAILLE.hauteur}
          />
          {minisAffiches?.source && (
            // ses mini-Clawds, posés à côté de lui dans leur propre dessin
            <Box key="minis" position="absolute" top={0} left={0}>
              <Svg source={avecT0(minisAffiches.source, dejaMinis)} alt={`Ses ${minis.length} mini-Clawds`} width={TAILLE.largeur} height={TAILLE.hauteur} />
            </Box>
          )}
          {!enNumero && bulle && bulleVue && bulleVisible && (
            // posée sur sa scène, dans son propre dessin : la scène ne redémarre pas
            <Box key="bulle" position="absolute" top={0} left={0}>
              <Svg
                source={svgBulle(anim, bulle, bulleVue.deja)}
                alt={`Bulle : ${bulle}`}
                width={TAILLE.largeur}
                height={TAILLE.hauteur}
              />
            </Box>
          )}
          {boutons}
          {dessinMot}
          {bulleMot}
        </Box>
        {gs && !atelierPose && (
          // sans atelier, sa rangée est la nôtre : il pose son numéro lui-même, par-dessus toute la bande,
          // à sa largeur en px (la bande ne se mesure qu'en cases : une de plus, l'app compte les cases entières ;
          // plus large que la bande, l'image y est ramenée, sans être étirée)
          <Box key="grande-scene" position="absolute" left={0} right={0} bottom={0}>
            <Svg source={avecT0(gs.svg, (maintenant - (typeof gs.debut === 'number' ? gs.debut : maintenant)) / 1000)} alt={`Clawd : ${n?.nom ?? 'numéro'}`} width={Math.round((e.props.bodyColumns + 1) * CELLULE)} height={gs.hauteur} />
          </Box>
        )}
      </Box>
    )
  }

  const { Text } = $.ui.resolve(e)
  return (
    <Box flexDirection="row" alignItems="flex-end">
      <Box flexDirection="column" flexGrow={1}>
        {carteBande}
        {dessous}
      </Box>
      <Box key="clawd" flexShrink={0} flexDirection="row" alignItems="center">
        {minis.slice(0, 5).map((m, i) => (
          <Text key={`mini-${i}`} color={(m.couleur ?? couleur).O}>
            {i === Math.min(minis.length, 5) - 1 ? '▪ ' : '▪'}
          </Text>
        ))}
        {EMOJI[bulle ?? anim] !== '' && <Text dimColor>{`${EMOJI[bulle ?? anim]} `}</Text>}
        <Box flexDirection="column">
          {CLAWD_TEXTE.map((l, i) => (
            <Text key={`clawd-${i}`} color={couleur.O}>{l}</Text>
          ))}
        </Box>
        {boutons}
        {bulleMot}
      </Box>
    </Box>
  )
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const ran = await next(e)
    derniereActivite = await $.clock.now()
    // son thème sur l'app (sans l'attendre : un thème qui tarde ne retient pas son réveil)
    void poseTheme($)
    // ses scènes repartent de zéro (les minuteurs de l'ancien module n'existent plus)
    await reinitialiseScenes($)
    // les échecs d'une session d'avant ne privent pas celle-ci de ses fêtes
    echecsDaffilee = 0
    dessinAffiche = null
    minisAffiches = null
    permissions.length = 0
    // (une équipe d'avant, un SubagentStop manqué : le minuteur d'une minute la range ; un rechargement ne la vide plus,
    // sinon les minis de sous-agents encore au travail disparaîtraient pour de bon)
    // un numéro laissé en plan par un rechargement : il rend tout, et le prochain attendra un peu
    numeroLance = false
    numeroLanceA = 0
    if (await read($, grandeScene)) await update($, grandeScene, () => null)
    if (await read($, numero)) await update($, numero, () => null)
    if ((await read($, emprunts)).length) await update($, emprunts, () => [])
    dernierNumero = derniereActivite
    // une nouvelle session (ou un rechargement) : son déménagement repartira du début de sa boucle
    boulotJoue = 0
    boulotDepuis = null
    boulotTour = -1
    boulotAttente = 0
    // (et ses jeux de cartons, ses sorties de minis, repartent sans souvenir : une horloge qui recule ne les bloque pas)
    dernierJeuCartons = 0
    jeuCartonsAvant = null
    derniereSortie = null
    coinVu = null
    // (de même ses réactions et les jeux de ses minis : la bande d'une autre session ne déclenche rien ici)
    dejaVu = null
    reaction = null
    derniereReaction = 0
    dernierJeuMinis = 0
    dernierPresse = 0
    pressesSansSuite = 0
    lieuNumero = null
    retourChez = null
    placeDuPassage = null
    modelesCopains.clear()
    await relitEnchaine($)
    // sa couleur suit le modèle qui tourne
    const m = await $.session.model().catch(() => null)
    if (m) await update($, modele, () => m)
    const total = await $.store.get('caresses')
    const visite = await $.store.get('visiteA').catch(() => undefined)
    derniereVisite = typeof visite === 'number' ? visite : 0
    await update($, caresses, () => (typeof total === 'number' ? total : 0))
    // son expérience, gardée d'une session à l'autre : son niveau et son insigne, sans refêter un niveau déjà atteint
    const points = await $.store.get('xp').catch(() => undefined)
    xp = typeof points === 'number' && points >= 0 ? points : 0
    // sa flamme reprend sa série gardée (vivante jusqu'à son jour de grâce, un palier plus bas ce jour-là)
    const serieGardee = ardeur(await lisVie($), derniereActivite)
    await update($, serieVivante, () => serieGardee)
    feuAllume = serieGardee >= 2
    await update($, momentVu, () => momentDe(new Date(derniereActivite).getHours()))
    xpANoter = 0
    niveauVu = niveauDe(xp)
    niveauAFeter = null
    if ((await read($, niveau)) !== niveauVu) await update($, niveau, () => niveauVu)
    // sa conscience, relue avant son réveil (son café compte) : fermé, il a dormi (il se réveille avec une petite
    // faim) ; et ton rythme
    raison = null
    arriveeDuJour = null
    // (son feu vient d'être garni : sa première bûche dans un quart d'heure)
    derniereBuche = derniereActivite
    dernierCarton = -Infinity
    finDuTourA = 0
    emotionPensee = 0
    guetPense = 0
    veilleJusqua = 0
    const espritGarde = espritDe(await $.store.get('esprit').catch(() => undefined))
    if (espritGarde) {
      const quand = await $.store.get('humeurA').catch(() => undefined)
      const absent = typeof quand === 'number' ? derniereActivite - quand : 0
      esprit = absent > 0 ? vieillit(espritGarde, absent, { dort: true }, derniereActivite) : espritGarde
    }
    rythme = rythmeDe(await $.store.get('rythme').catch(() => undefined))
    // la première session de la journée, il sort du lit ; ensuite, il est en forme ;
    // et si tu étais parti longtemps, il te fait la fête (après son café, le matin)
    const retour = await retrouvailles($, derniereActivite)
    // une session de plus ensemble, et peut-être une nouvelle journée (sa série de jours)
    sessionANoter = derniereActivite
    if (await premierDuJour($, derniereActivite)) {
      await emerge($)
      // et la veille lui revient (dans une session que tu vois : une session en arrière-plan ne le gâche pas)
      souvenirAJouer = derniereActivite
    } else if (!retour) await scene($, 'coucou', 4000)
    if (retour) await scene($, retour, dureeScene(retour) * 1000)

    // son humeur, relue d'une session à l'autre
    const gardee = await $.store.get('humeur')
    if (estHumeur(gardee)) {
      // fermé un moment : il s'est reposé pendant ce temps (le matin, il est en forme)
      const quand = await $.store.get('humeurA')
      const absent = typeof quand === 'number' ? derniereActivite - quand : 0
      humeur = absent > 0 ? vit(gardee, absent, { dort: true, seul: false }) : gardee
    }
    humeurVecue = derniereActivite
    // une sieste en cours quand le mod a été rechargé : elle garde une fin (sinon il dormirait jusqu'à ton prochain message)
    if ((await read($, dort)) && !estNuit(new Date(derniereActivite).getHours()) && finSieste === null) {
      finSieste = derniereActivite + (3 + Math.random() * 3) * 60_000
    }

    // son sommeil : la nuit, quand tu n'es plus là, il dort jusqu'à ton retour ;
    // le jour, il ne s'endort qu'à plat (après une bonne vingtaine de minutes
    // à s'occuper sans toi) et pour une sieste, dont il se réveille tout seul
    $.clock.every(60_000, () => {
      void (async () => {
        const maintenant = await $.clock.now()
        // le moment de la journée : son feu en fond de l'app change de ciel
        const ciel = momentDe(new Date(maintenant).getHours())
        if ((await read($, momentVu)) !== ciel) await update($, momentVu, () => ciel)
        await vitSonHumeur($, maintenant)
        await $.store.set('humeur', humeurActuelle()).catch(() => {})
        await $.store.set('humeurA', maintenant).catch(() => {})
        await $.store.set('esprit', { besoins: esprit.besoins, emotion: esprit.emotion }).catch(() => {})
        // ton rythme, relu : une autre session a pu te voir (ici, il ne te guette pas pendant que tu travailles ailleurs)
        rythme = fusionne(rythme, rythmeDe(await $.store.get('rythme').catch(() => undefined)))
        // ce qu'il a gagné, ajouté au total gardé
        await noteXp($).catch(() => {})
        // un mini-Clawd dont le sous-agent est fini (son SubagentStop manqué) s'en va
        const equipe = await read($, copains)
        if (equipe.length) {
          const agents = await $.agent.list().catch(() => null)
          if (agents) {
            const vivants = new Set(agents.filter(a => !['completed', 'failed', 'killed'].includes(a.status)).map(a => a.id))
            const partis = equipe.filter(c => {
              const age = maintenant - (c.depuis ?? 0)
              if (age > PLAFOND_MINI_MS) return true
              // un agent de workflow n'est jamais listé : il attend son SubagentStop
              return !c.workflow && !vivants.has(c.id) && age > 60_000
            })
            if (partis.length) await update($, copains, l => l.filter(c => !partis.some(p => p.id === c.id)))
          }
        }
        // la fenêtre de 5 h s'est remise à zéro : il n'est plus épuisé (sans attendre ta prochaine réponse)
        if (resetCinqH !== null && maintenant >= resetCinqH && (await read($, fatigue))) await update($, fatigue, () => false)
        const dodo = (await read($, dort)) === true
        if (!dodo) {
          // pas de sieste pendant que Claude travaille : ses cartons ne disparaissent pas en plein déménagement
          if (maintenant - derniereActivite <= SOMMEIL_MS || auTravail) return
          // levé pour te guetter : il veille encore un peu
          if (maintenant < veilleJusqua && veilleJusqua - maintenant <= VEILLE_MS) return
          const nuit = estNuit(new Date(maintenant).getHours())
          if (!nuit && humeur.energie > 0) return
          // il finit d'abord ce qu'il fait, et n'en commence pas d'autre : il s'endort dès la fin
          // (sa balade, elle, s'interrompt : il s'allonge là où il est)
          if (((await read($, activite)) !== null && maintenant < finActivite) || (enScene && maintenant < enScene.fin) || (await read($, numero)) !== null) {
            sommeilEnAttente = { nuit }
            return
          }
          await sEndort($, maintenant, nuit)
          return
        }
        // ton heure approche (il connaît ton rythme) : il se lève tout seul pour te guetter, une fois par jour
        if (finSieste === null && leveLe !== jourDe(maintenant) && moment(rythme, maintenant)?.quoi === 'bientot') {
          leveLe = jourDe(maintenant)
          veilleJusqua = maintenant + VEILLE_MS
          humeur = { ...humeur, energie: 1 }
          await update($, dort, () => false)
          await emerge($)
          await occupe($, null)
          return
        }
        if (finSieste !== null && maintenant >= finSieste) {
          // sa sieste est finie : il émerge, en forme, et retourne à ses occupations ; la nuit, elle devient son
          // sommeil de nuit : il dort jusqu'à ton retour (pas de réveil, café compris, pour se rendormir une minute après)
          finSieste = null
          if (estNuit(new Date(maintenant).getHours())) return
          humeur = { ...humeur, energie: 1 }
          await update($, dort, () => false)
          await emerge($)
          await occupe($, null)
        }
      })().catch(() => {})
    })

    // au repos : sa balade, puis une activité au hasard, puis la balade… et
    // de temps en temps, un numéro sur toute la bande
    await occupe($, null)
    // toutes les 4 s : assez fin pour des scènes de plusieurs secondes, et moitié moins de travail (son humeur vit dans le minuteur d'une minute)
    $.clock.every(4000, () => {
      void (async () => {
        const maintenant = await $.clock.now()
        tic++
        // son mot lu dans une autre session : sa bulle s'en va ici aussi (pas de bulle, pas de lecture)
        await motLuAilleurs($).catch(() => {})
        // un niveau atteint quand on ne le voyait pas : il le fête maintenant qu'on le voit
        if (niveauAFeter !== null && dessine) await feteNiveau($)
        if (faitsAFeter.length && dessine) await feteFaits($)
        // une session qu'on voit : comptée (et sa série de jours) ; et la veille lui revient, après son réveil
        if (dessine && sessionANoter !== null) {
          sessionANoter = null
          void compte($, v => nouvelleJournee(maintenant)({ ...v, sessions: v.sessions + 1 }))
          // (tu viens de l'ouvrir : tu es là, ton rythme le note ; il ne te guette pas alors que tu es devant lui)
          await noteRythme($, maintenant).catch(() => {})
        }
        // sa carte ouverte suit ce qu'il vit (son expérience, votre vie commune, son humeur, ses nouvelles)
        await rafraichitCarte($)
        if (dessine && souvenirAJouer !== null) {
          const t = souvenirAJouer
          souvenirAJouer = null
          await seSouvient($, t)
        }
        if (numeroLance) {
          const n = await read($, numero)
          if (n) {
            // un numéro resté sans fin (ses minuteurs perdus) : il rend tout ; la bande cachée sous lui (masquée, un
            // questionnaire par-dessus) : il rend tout (une cible partie, elle, ne le coupe pas : voir `bandePartie`)
            if (!(maintenant <= n.fin + 2000) || sondage || (await bandePartie($, n))) await finNumero($, n.id)
            return
          }
          // décidé mais pas encore écrit (joueNumero pose son numéro en ce moment) : on ne le croit pas fini
          // (une horloge qui a reculé ne le garde pas « en train de s'écrire » pour toujours)
          if (maintenant >= numeroLanceA && maintenant - numeroLanceA < 10_000) return
          numeroLance = false
        } else if (maintenant < finActivite && tic % 8 !== 0) {
          // une activité se joue, aucun numéro : rien à vérifier (le nettoyage de secours ne passe qu'une fois sur huit) ;
          // il garde quand même un œil sur la bande, pour y réagir après ; en balade (pas une activité), il y va tout de suite
          if ((await read($, activite)) === null && !(await read($, passage)) && !(await read($, dort))) await reagit($, maintenant)
          else await remarque($, maintenant)
          return
        }
        // plus de numéro, mais un emprunt ou un dessin resté là : il rend tout (une fois sur huit si rien ne l'a lancé)
        if (tic % 8 === 0 || (await read($, numero)) === null) {
          // (revérifié au moment d'écrire : un numéro qui vient de se poser garde ce qu'il a écrit)
          if ((await read($, emprunts)).length) await update($, emprunts, l => (numeroLance ? l : []))
          if (await read($, grandeScene)) await update($, grandeScene, g => (numeroLance ? g : null))
        }
        if (await read($, dort)) return
        // une scène passagère (il attend ta permission, une question…) : il note ce qui change, et y réagira après
        if (await read($, passage)) {
          await remarque($, maintenant)
          return
        }
        // ce qui vient de changer sur la bande d'abord : il y réagit
        if (await reagit($, maintenant)) return
        // ses minis là : ce sont eux qui sortent jouer, de temps en temps
        if ((await read($, copains)).length) {
          await jeuDeMinis($, maintenant)
          return
        }
        if (await surprise($, maintenant)) return
        if (maintenant < finActivite) return
        // au travail, ses cartons : l'activité finie, il n'en commence pas d'autre… mais de temps en temps, il fait
        // autre chose d'un carton
        if (auTravail) {
          if (await read($, activite)) await update($, activite, () => null)
          await jeuDeCartons($, maintenant)
          return
        }
        // il a sommeil : pas de nouvelle activité, il s'endort là
        if (sommeilEnAttente && !auTravail) return sEndort($, maintenant, sommeilEnAttente.nuit)
        await occupe($, (await read($, activite)) ? null : await activiteAuRepos($, maintenant))
      })().catch(() => {})
    })
    return ran
  })

  on('prompt.submit', async ($, e, next) => {
    // ton message fait de ce tour le tien (même glissé dans un tour lancé par une notification) ; un autre ne dit à qui
    // est le tour que s'il en lance un (pas glissé dans un des tiens)
    if (deToi(e)) tourDeToi = true
    else if (e.turnId === undefined) tourDeToi = false
    // une notification de tâche, une routine, une autre session : ce n'est pas toi qui parles (il ne se réveille pas, ta séance ne continue pas)
    if (!deToi(e)) return next(e)
    const dormait = (await read($, dort)) === true
    await reveil($)
    // tu lui parles : il finit ce qu'il fait (une action ne se coupe jamais), puis te répond
    const maintenant = await $.clock.now()
    await relitEnchaine($)
    travaille(maintenant)
    await noteRythme($, maintenant)
    const heure = new Date(maintenant).getHours()
    // la session est restée ouverte toute la nuit : il se réveille avec toi ; tu étais parti longtemps : il te fait la fête
    const retour = await retrouvailles($, maintenant)
    if (await premierDuJour($, maintenant)) {
      // une nouvelle journée dans une session restée ouverte : sa série continue
      void compte($, nouvelleJournee(maintenant))
      // (levé tout seul pour te guetter, et encore debout : il ne refait pas son réveil)
      if (dormait || leveLe !== jourDe(maintenant)) await emerge($)
      await seSouvient($, maintenant)
      if (retour) await scene($, retour, dureeScene(retour) * 1000)
    } else if (retour) {
      await scene($, retour, dureeScene(retour) * 1000)
    } else if (heure >= 1 && heure < 6 && !couchePropose) {
      couchePropose = true
      await scene($, 'nuit', 6000)
    } else {
      await scene($, 'ecoute', 1800)
    }
    return next(e)
  })

  on('tool.call', { tool: 'Bash' }, ($, e, next) => shell($, e.command, e.agentId, () => next(e)))
  on('tool.call', { tool: 'PowerShell' }, ($, e, next) => shell($, e.command, e.agentId, () => next(e)))

  on('tool.call', { tool: /^(Edit|Write|NotebookEdit)$/ }, async ($, e, next) => {
    if (!tourDeToi && (await read($, dort))) return next(e)
    if (tourDeToi) await reveil($)
    if (e.agentId) await copainFait($, e.agentId, 'ecrit')
    else {
      if (tourDeToi) travaille(derniereActivite)
      await petiteScene($, 'ecrit', 3500)
    }
    return next(e)
  })

  on('tool.call', { tool: /^(Read|Grep|Glob|WebSearch|WebFetch)$/ }, async ($, e, next) => {
    if (!tourDeToi && (await read($, dort))) return next(e)
    if (tourDeToi) await reveil($)
    if (e.agentId) await copainFait($, e.agentId, 'cherche')
    else {
      if (tourDeToi) travaille(derniereActivite)
      await petiteScene($, 'cherche', 2500)
    }
    return next(e)
  })

  // Un sous-agent démarre : un mini-Clawd arrive et se met au boulot
  on('classic.SubagentStart', async ($, e, next) => {
    await reveil($)
    const modele = modelesCopains.get(e.agent_id)
    const depuis = await $.clock.now()
    const deWorkflow = agentsWorkflow.has(e.agent_id) ? { workflow: true as const } : {}
    await update($, copains, l => [...l.filter(c => c.id !== e.agent_id), { id: e.agent_id, type: e.agent_type, fait: 'marche' as const, modele, depuis, ...deWorkflow }])
    return next(e)
  })

  // Un sous-agent démarre sur un modèle : son mini-Clawd en prendra la couleur.
  // Selon l'ordre des événements, le mini est déjà là ou pas encore.
  on('agent.spawn', async ($, e, next) => {
    const r = await next(e)
    if (r.deny === undefined && r.agentId && e.workflow) {
      agentsWorkflow.add(r.agentId)
      if (agentsWorkflow.size > 200) agentsWorkflow.delete(agentsWorkflow.values().next().value!)
      const id = r.agentId
      if ((await read($, copains)).some(c => c.id === id && !c.workflow)) await update($, copains, l => l.map(c => (c.id === id ? { ...c, workflow: true as const } : c)))
    }
    if (r.deny === undefined && r.agentId && r.model) {
      const { agentId, model } = r
      modelesCopains.set(agentId, model)
      // des agents sans SubagentStop (workflows, agents tués) : on ne garde que les derniers
      if (modelesCopains.size > 50) modelesCopains.delete(modelesCopains.keys().next().value!)
      if ((await read($, copains)).some(c => c.id === agentId)) {
        await update($, copains, l => l.map(c => (c.id === agentId ? { ...c, modele: model } : c)))
      }
    }
    return r
  })

  // Il a fini : son mini-Clawd vient rendre son travail au chef (ce qu'il
  // faisait en dernier dit quoi : la loupe, la feuille, le marteau, le carton),
  // reçoit une tape sur la tête et s'en va, chaque fois d'une autre façon
  // (en trottinant, d'un plongeon dans le vide, pouf, en fusée, en tourbillon)
  on('classic.SubagentStop', async ($, e, next) => {
    const ran = await next(e)
    modelesCopains.delete(e.agent_id)
    const c = (await read($, copains)).find(c => c.id === e.agent_id)
    if (c) {
      await update($, copains, l => l.filter(c => c.id !== e.agent_id))
      rapportSuivant = { fait: c.fait, couleur: teinteConnue(c.modele) }
      // deux minis qui rendent leur travail à la fois : le second attend que le premier ait fini
      await scene($, 'rapport', RAPPORT_S * 1000, false, FRAICHE_IMPORTANT_MS)
    }
    return ran
  })

  on('turn.complete', async ($, e, next) => {
    const ran = await next(e)
    if (e.agentId !== undefined) return ran
    // au prochain tour, son déménagement repart du début de sa boucle
    toursFinis++
    // un tour que tu n'as pas lancé (une notification de tâche, une routine) : ce n'est pas ta séance
    const deToiCeTour = tourDeToi
    if (deToiCeTour) derniereActivite = await $.clock.now()
    // (son déménagement fini : un carton vide ira peut-être au feu)
    finDuTourA = await $.clock.now()
    // un tour fini (même interrompu) : rien de ce qu'il montrait ne tourne plus (commande, question, permission, compactage,
    // sa cachette) ; affiché jusqu'à ce que ce qu'il dit du tour le remplace d'un coup
    permissions.length = 0
    const affichee = await arrete($, a => [...LONGUES, 'tasse', 'attend', 'question', 'cache'].includes(a), true)
    try {
      // (et pendant qu'il dort, il ne se réveille pas pour lui)
      if (!deToiCeTour && (await read($, dort))) return ran
      // ce qu'il montre encore, sans ce qui vient de s'arrêter
      const affiche = await read($, passage)
      const p = affiche && affiche.id !== affichee ? affiche : null
      // deux heures que tu enchaînes : il t'apporte un verre d'eau (pas en pleine fête ni en plein grand moment)
      const calme = !e.isAborted && e.reason !== 'error' && !(p && [...EMOTIONS, ...LONGUES, 'fete'].includes(p.anim))
      if (deToiCeTour && (await pauseDue($, derniereActivite, calme))) await scene($, 'pause', dureeScene('pause') * 1000)
      else if (e.isAborted) await scene($, 'surpris', 4000)
      // déjà dit par le verdict d'une commande (en cours ou en file) : il ne le redit pas
      else if (e.reason === 'error') {
        if (!dejaDit('triste', p)) await scene($, 'triste', 6000)
      } else if (e.reason === 'refusal') await scene($, 'surpris', 3000)
      else if (e.durationMs > LONG_TOUR_MS) {
        // pas de fête sur un échec qui vient d'être dit (tests rouges, découragement), ni par-dessus une autre
        if (echecsDaffilee === 0 && !(['fete', 'delivrance', 'triste', 'gratte', 'decourage', 'livraison', 'drapeau'] as ClawdAnim[]).some(a => dejaDit(a, p))) await scene($, 'fete', 6000)
      }
      else {
        // ne pas écraser une fête de build/push qui vient d'arriver
        // (le lundi matin, il lui arrive de bâiller au lieu de sauter)
        if (!p || ['cherche', 'ecrit', 'attend', 'question'].includes(p.anim))
          await (deguisementDu(derniereActivite) === 'cernes' && Math.random() < ENVIE_P ? scene($, 'baille', BAILLE_S * 1000) : scene($, 'ecoute', 2500))
      }
      return ran
    } finally {
      await efface($, affichee)
    }
  })

  // La conversation se compacte : il saute sur la pile de feuilles pour la
  // tasser tant que ça dure, puis montre le petit paquet qu'il en a fait
  on('session.compact', async ($, e, next) => {
    // ni les calculs faits d'avance, ni les compactages des sous-agents
    if (e.trigger === 'precompute' || e.agentId !== undefined) return next(e)
    // un compactage d'un tour que tu n'as pas lancé, pendant qu'il dort : il ne se réveille pas
    if (!tourDeToi && (await read($, dort))) return next(e)
    await reveil($)
    await scene($, 'tasse', LONG)
    try {
      const r = await next(e)
      // le compactage est fini, réussi ou non : la pile ne se tasse plus
      await arrete($, a => a === 'tasse')
      if (r.skip === undefined) {
        // le contexte est redescendu : il pourra de nouveau avoir le vertige
        vertigeMontre = false
        await scene($, 'paquet', 6000)
      }
      return r
    } catch (err) {
      await arrete($, a => a === 'tasse')
      await scene($, 'triste', 6000)
      throw err
    }
  })

  // Une action se termine (autorisée ou refusée) : il n'attend plus ta réponse ; chaque outil lancé ensemble (le sien
  // ou celui d'un sous-agent) lui rapporte un point d'expérience
  on('tool.call', async ($, e, next) => {
    try {
      return await next(e)
    } finally {
      // un outil d'un sous-agent qui finit ne baisse pas la patte : la permission du tour principal attend toujours
      if (e.agentId === undefined) await finAttente($, clePermission(e.tool, e)).catch(() => {})
      outilsANoter++
      await gagne($, XP_OUTIL).catch(() => {})
    }
  })

  // Claude attend ta permission : il se tourne vers toi, lève la patte et tape
  // du pied. Une commande qui dure (build, tests…) garde sa scène : le mod ne
  // sait pas quand tu réponds, il resterait la patte levée pendant tout le build.
  // Il ne décide rien : la demande passe telle quelle, en dernier (l'annuaire le
  // vérifie). Si une règle la tranche, sa patte retombe quand l'action est faite.
  on('classic.PermissionRequest', async ($, e, next) => {
    // la demande d'un sous-agent : son mini-Clawd la porte, pas lui (et rien ne baisserait sa patte)
    if (e.agent_id === undefined) {
      permissions.push(clePermission(e.tool_name, e.tool_input))
      try {
        await reveil($)
        const p = await read($, passage)
        if (!p || !LONGUES.includes(p.anim)) await scene($, 'attend', LONG)
      } catch {
        // (sa patte n'empêche jamais la demande d'arriver jusqu'à toi)
      }
    }
    return next(e)
  })

  // Claude te pose une question : il brandit sa pancarte « ? » jusqu'à ta réponse
  on('tool.call', { tool: 'AskUserQuestion' }, async ($, e, next) => {
    await reveil($)
    await scene($, 'question', LONG)
    try {
      return await next(e)
    } finally {
      await arrete($, a => a === 'question').catch(() => {})
    }
  })

  // Le modèle change : sa couleur avec
  on('classic.PostModelSwitch', async ($, e, next) => {
    const ran = await next(e)
    await update($, modele, () => e.to_model)
    return ran
  })

  // Claude agit sans te demander (mode auto ou bypass) : il met sa visière de pilote automatique. Chaque événement du
  // tour principal dit le mode du moment : l'ouverture de la session, ton message, chaque outil fini
  on('classic.SessionStart', async ($, e, next) => {
    const r = await next(e)
    await notePilote($, e).catch(() => {})
    return r
  })
  on('classic.UserPromptSubmit', async ($, e, next) => {
    const r = await next(e)
    await notePilote($, e).catch(() => {})
    return r
  })
  on('classic.PostToolUse', async ($, e, next) => {
    const r = await next(e)
    await notePilote($, e).catch(() => {})
    return r
  })

  // /clear ou une reprise : le même module continue sur une autre conversation (sans session.start) ;
  // les builds ratés de l'autre ne privent pas celle-ci de ses fêtes ; son contexte repart de zéro (plus de sueur) ;
  // ce qu'il a gagné est noté
  on('session.end', async ($, e, next) => {
    echecsDaffilee = 0
    if (await read($, transpire)) await update($, transpire, () => 0)
    await noteXp($).catch(() => {})
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    const w = e.rateLimits.find(w => w.kind === 'five_hour')
    const r = w?.resetsAt ? Date.parse(w.resetsAt) : NaN
    resetCinqH = Number.isNaN(r) ? null : r
    const épuisé = (w?.percentUsed ?? 0) >= 90 && !(resetCinqH !== null && resetCinqH <= (await $.clock.now()))
    if (épuisé !== (await read($, fatigue))) await update($, fatigue, () => épuisé)
    // redescendu sous 70 % (un /clear, une reprise, un compactage) : le prochain trop-plein le refera tituber
    if (e.context.percent !== undefined && e.context.percent < 70) vertigeMontre = false
    // le contexte se remplit : il transpire (une goutte à la moitié, deux et les joues rouges passé 70 %)
    if (e.context.percent !== undefined) {
      const s = sueurDe(e.context.percent)
      if ((await read($, transpire)) !== s) await update($, transpire, () => s)
    }
    if ((e.context.percent ?? 0) >= 85 && !vertigeMontre) {
      vertigeMontre = true
      // un avertissement : il attend son tour jusqu'à une minute plutôt que de tomber (il ne revient qu'après un compactage)
      await scene($, 'vertige', 6000, false, FRAICHE_IMPORTANT_MS)
    }
    return next(e)
  })

  // /clawd : son niveau et son humeur, montre (un numéro, une scène), voit ; la version perso a la sienne (perso.tsx)
  if (commandePublique.active) {
    on('session.start', { cwd: /^/ }, async ($, e, next) => {
      await $.command
        .register({ name: 'clawd', description: 'Clawd : son niveau, ou montre <numéro | bande | scène> · voit · livret · carte · mots · thème', argumentHint: '[montre <numéro | bande | scène> | voit | livret | carte | mots]' })
        .catch(() => {})
      return next(e)
    })
    on('command.run', { command: 'clawd' }, async ($, e) => ({ text: await commandeDeBase($, e.args.trim()) }))
  }

  // ------------------------------------------------------------ dessin

  // sa carte, dans son panneau (⭐ au survol, 💬, /clawd carte)
  on('ui.render', { component: 'Pane', requestId: CARTE }, async ($, e) => vueCarte($, e, e.props.bodyColumns, false))

  on('ui.render', { component: 'AbovePrompt' }, bandeDe)
  // une app qui s'attache à la session (ton téléphone, l'app de bureau) : son thème reposé pour elle
  on('session.attach', async ($, e, next) => {
    const r = await next(e)
    if (e.surface === 'desktop' || e.surface === 'mobile') await poseTheme($, `${e.surface} attaché`)
    return r
  })
  // son feu de camp, en fond de l'app (son thème le demande : fond.ts), à la taille de sa série
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.props.scene !== 'feu' || (e.surface !== 'desktop' && e.surface !== 'mobile')) return next(e)
    const { Svg } = $.ui.resolve(e)
    const ciel = await read($, momentVu)
    return <Svg source={sceneFeu(flammeDe(await read($, serieVivante)), ciel)} alt={ALT_FOND[ciel]} isInteractive />
  })
  on('ui.render', { component: 'AbovePrompt', plugin: 'atelier' }, bandeDe)
}
