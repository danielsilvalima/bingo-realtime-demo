import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'webhook.pixup': { paramsTuple?: []; params?: {} }
    'auth.register': { paramsTuple?: []; params?: {} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'auth.logout': { paramsTuple?: []; params?: {} }
    'auth.me': { paramsTuple?: []; params?: {} }
    'bingo.current_round': { paramsTuple?: []; params?: {} }
    'bingo.round_participants': { paramsTuple?: []; params?: {} }
    'bingo.show_round': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'bingo.my_cards': { paramsTuple?: []; params?: {} }
    'bingo.buy_cards': { paramsTuple?: []; params?: {} }
    'bingo.prize_history': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple?: []; params?: {} }
    'profile.update': { paramsTuple?: []; params?: {} }
    'profile.transactions': { paramsTuple?: []; params?: {} }
    'profile.affiliate_summary': { paramsTuple?: []; params?: {} }
    'profile.withdraw': { paramsTuple?: []; params?: {} }
    'profile.deposit': { paramsTuple?: []; params?: {} }
    'profile.check_deposit': { paramsTuple: [ParamValue]; params: {'transactionId': ParamValue} }
  }
  GET: {
    'auth.me': { paramsTuple?: []; params?: {} }
    'bingo.current_round': { paramsTuple?: []; params?: {} }
    'bingo.round_participants': { paramsTuple?: []; params?: {} }
    'bingo.show_round': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'bingo.my_cards': { paramsTuple?: []; params?: {} }
    'bingo.prize_history': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple?: []; params?: {} }
    'profile.transactions': { paramsTuple?: []; params?: {} }
    'profile.affiliate_summary': { paramsTuple?: []; params?: {} }
    'profile.check_deposit': { paramsTuple: [ParamValue]; params: {'transactionId': ParamValue} }
  }
  HEAD: {
    'auth.me': { paramsTuple?: []; params?: {} }
    'bingo.current_round': { paramsTuple?: []; params?: {} }
    'bingo.round_participants': { paramsTuple?: []; params?: {} }
    'bingo.show_round': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'bingo.my_cards': { paramsTuple?: []; params?: {} }
    'bingo.prize_history': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple?: []; params?: {} }
    'profile.transactions': { paramsTuple?: []; params?: {} }
    'profile.affiliate_summary': { paramsTuple?: []; params?: {} }
    'profile.check_deposit': { paramsTuple: [ParamValue]; params: {'transactionId': ParamValue} }
  }
  POST: {
    'webhook.pixup': { paramsTuple?: []; params?: {} }
    'auth.register': { paramsTuple?: []; params?: {} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'auth.logout': { paramsTuple?: []; params?: {} }
    'bingo.buy_cards': { paramsTuple?: []; params?: {} }
    'profile.withdraw': { paramsTuple?: []; params?: {} }
    'profile.deposit': { paramsTuple?: []; params?: {} }
  }
  PUT: {
    'profile.update': { paramsTuple?: []; params?: {} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}