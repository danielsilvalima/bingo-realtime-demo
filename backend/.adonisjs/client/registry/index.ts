/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

const placeholder: any = {}

const routes = {
  'webhook.pixup': {
    methods: ["POST"],
    pattern: '/webhooks/pixup',
    tokens: [{"old":"/webhooks/pixup","type":0,"val":"webhooks","end":""},{"old":"/webhooks/pixup","type":0,"val":"pixup","end":""}],
    types: placeholder as Registry['webhook.pixup']['types'],
  },
  'auth.register': {
    methods: ["POST"],
    pattern: '/api/v1/auth/register',
    tokens: [{"old":"/api/v1/auth/register","type":0,"val":"api","end":""},{"old":"/api/v1/auth/register","type":0,"val":"v1","end":""},{"old":"/api/v1/auth/register","type":0,"val":"auth","end":""},{"old":"/api/v1/auth/register","type":0,"val":"register","end":""}],
    types: placeholder as Registry['auth.register']['types'],
  },
  'auth.login': {
    methods: ["POST"],
    pattern: '/api/v1/auth/login',
    tokens: [{"old":"/api/v1/auth/login","type":0,"val":"api","end":""},{"old":"/api/v1/auth/login","type":0,"val":"v1","end":""},{"old":"/api/v1/auth/login","type":0,"val":"auth","end":""},{"old":"/api/v1/auth/login","type":0,"val":"login","end":""}],
    types: placeholder as Registry['auth.login']['types'],
  },
  'auth.logout': {
    methods: ["POST"],
    pattern: '/api/v1/auth/logout',
    tokens: [{"old":"/api/v1/auth/logout","type":0,"val":"api","end":""},{"old":"/api/v1/auth/logout","type":0,"val":"v1","end":""},{"old":"/api/v1/auth/logout","type":0,"val":"auth","end":""},{"old":"/api/v1/auth/logout","type":0,"val":"logout","end":""}],
    types: placeholder as Registry['auth.logout']['types'],
  },
  'auth.me': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/auth/me',
    tokens: [{"old":"/api/v1/auth/me","type":0,"val":"api","end":""},{"old":"/api/v1/auth/me","type":0,"val":"v1","end":""},{"old":"/api/v1/auth/me","type":0,"val":"auth","end":""},{"old":"/api/v1/auth/me","type":0,"val":"me","end":""}],
    types: placeholder as Registry['auth.me']['types'],
  },
  'bingo.current_round': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/bingo/round/current',
    tokens: [{"old":"/api/v1/bingo/round/current","type":0,"val":"api","end":""},{"old":"/api/v1/bingo/round/current","type":0,"val":"v1","end":""},{"old":"/api/v1/bingo/round/current","type":0,"val":"bingo","end":""},{"old":"/api/v1/bingo/round/current","type":0,"val":"round","end":""},{"old":"/api/v1/bingo/round/current","type":0,"val":"current","end":""}],
    types: placeholder as Registry['bingo.current_round']['types'],
  },
  'bingo.round_participants': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/bingo/round/participants',
    tokens: [{"old":"/api/v1/bingo/round/participants","type":0,"val":"api","end":""},{"old":"/api/v1/bingo/round/participants","type":0,"val":"v1","end":""},{"old":"/api/v1/bingo/round/participants","type":0,"val":"bingo","end":""},{"old":"/api/v1/bingo/round/participants","type":0,"val":"round","end":""},{"old":"/api/v1/bingo/round/participants","type":0,"val":"participants","end":""}],
    types: placeholder as Registry['bingo.round_participants']['types'],
  },
  'bingo.show_round': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/bingo/round/:id',
    tokens: [{"old":"/api/v1/bingo/round/:id","type":0,"val":"api","end":""},{"old":"/api/v1/bingo/round/:id","type":0,"val":"v1","end":""},{"old":"/api/v1/bingo/round/:id","type":0,"val":"bingo","end":""},{"old":"/api/v1/bingo/round/:id","type":0,"val":"round","end":""},{"old":"/api/v1/bingo/round/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['bingo.show_round']['types'],
  },
  'bingo.my_cards': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/bingo/my-cards',
    tokens: [{"old":"/api/v1/bingo/my-cards","type":0,"val":"api","end":""},{"old":"/api/v1/bingo/my-cards","type":0,"val":"v1","end":""},{"old":"/api/v1/bingo/my-cards","type":0,"val":"bingo","end":""},{"old":"/api/v1/bingo/my-cards","type":0,"val":"my-cards","end":""}],
    types: placeholder as Registry['bingo.my_cards']['types'],
  },
  'bingo.buy_cards': {
    methods: ["POST"],
    pattern: '/api/v1/bingo/buy-cards',
    tokens: [{"old":"/api/v1/bingo/buy-cards","type":0,"val":"api","end":""},{"old":"/api/v1/bingo/buy-cards","type":0,"val":"v1","end":""},{"old":"/api/v1/bingo/buy-cards","type":0,"val":"bingo","end":""},{"old":"/api/v1/bingo/buy-cards","type":0,"val":"buy-cards","end":""}],
    types: placeholder as Registry['bingo.buy_cards']['types'],
  },
  'bingo.prize_history': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/bingo/prizes/history',
    tokens: [{"old":"/api/v1/bingo/prizes/history","type":0,"val":"api","end":""},{"old":"/api/v1/bingo/prizes/history","type":0,"val":"v1","end":""},{"old":"/api/v1/bingo/prizes/history","type":0,"val":"bingo","end":""},{"old":"/api/v1/bingo/prizes/history","type":0,"val":"prizes","end":""},{"old":"/api/v1/bingo/prizes/history","type":0,"val":"history","end":""}],
    types: placeholder as Registry['bingo.prize_history']['types'],
  },
  'profile.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/profile',
    tokens: [{"old":"/api/v1/profile","type":0,"val":"api","end":""},{"old":"/api/v1/profile","type":0,"val":"v1","end":""},{"old":"/api/v1/profile","type":0,"val":"profile","end":""}],
    types: placeholder as Registry['profile.show']['types'],
  },
  'profile.update': {
    methods: ["PUT"],
    pattern: '/api/v1/profile',
    tokens: [{"old":"/api/v1/profile","type":0,"val":"api","end":""},{"old":"/api/v1/profile","type":0,"val":"v1","end":""},{"old":"/api/v1/profile","type":0,"val":"profile","end":""}],
    types: placeholder as Registry['profile.update']['types'],
  },
  'profile.transactions': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/profile/transactions',
    tokens: [{"old":"/api/v1/profile/transactions","type":0,"val":"api","end":""},{"old":"/api/v1/profile/transactions","type":0,"val":"v1","end":""},{"old":"/api/v1/profile/transactions","type":0,"val":"profile","end":""},{"old":"/api/v1/profile/transactions","type":0,"val":"transactions","end":""}],
    types: placeholder as Registry['profile.transactions']['types'],
  },
  'profile.affiliate_summary': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/profile/affiliate/summary',
    tokens: [{"old":"/api/v1/profile/affiliate/summary","type":0,"val":"api","end":""},{"old":"/api/v1/profile/affiliate/summary","type":0,"val":"v1","end":""},{"old":"/api/v1/profile/affiliate/summary","type":0,"val":"profile","end":""},{"old":"/api/v1/profile/affiliate/summary","type":0,"val":"affiliate","end":""},{"old":"/api/v1/profile/affiliate/summary","type":0,"val":"summary","end":""}],
    types: placeholder as Registry['profile.affiliate_summary']['types'],
  },
  'profile.withdraw': {
    methods: ["POST"],
    pattern: '/api/v1/profile/withdraw',
    tokens: [{"old":"/api/v1/profile/withdraw","type":0,"val":"api","end":""},{"old":"/api/v1/profile/withdraw","type":0,"val":"v1","end":""},{"old":"/api/v1/profile/withdraw","type":0,"val":"profile","end":""},{"old":"/api/v1/profile/withdraw","type":0,"val":"withdraw","end":""}],
    types: placeholder as Registry['profile.withdraw']['types'],
  },
  'profile.deposit': {
    methods: ["POST"],
    pattern: '/api/v1/profile/deposit',
    tokens: [{"old":"/api/v1/profile/deposit","type":0,"val":"api","end":""},{"old":"/api/v1/profile/deposit","type":0,"val":"v1","end":""},{"old":"/api/v1/profile/deposit","type":0,"val":"profile","end":""},{"old":"/api/v1/profile/deposit","type":0,"val":"deposit","end":""}],
    types: placeholder as Registry['profile.deposit']['types'],
  },
  'profile.check_deposit': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/profile/deposit/:transactionId/status',
    tokens: [{"old":"/api/v1/profile/deposit/:transactionId/status","type":0,"val":"api","end":""},{"old":"/api/v1/profile/deposit/:transactionId/status","type":0,"val":"v1","end":""},{"old":"/api/v1/profile/deposit/:transactionId/status","type":0,"val":"profile","end":""},{"old":"/api/v1/profile/deposit/:transactionId/status","type":0,"val":"deposit","end":""},{"old":"/api/v1/profile/deposit/:transactionId/status","type":1,"val":"transactionId","end":""},{"old":"/api/v1/profile/deposit/:transactionId/status","type":0,"val":"status","end":""}],
    types: placeholder as Registry['profile.check_deposit']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
