/* eslint-disable prettier/prettier */
/// <reference path="../manifest.d.ts" />

import type { ExtractBody, ExtractErrorResponse, ExtractQuery, ExtractQueryForGet, ExtractResponse } from '@tuyau/core/types'
import type { InferInput, SimpleError } from '@vinejs/vine/types'

export type ParamValue = string | number | bigint | boolean

export interface Registry {
  'webhook.pixup': {
    methods: ["POST"]
    pattern: '/webhooks/pixup'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/webhook_controller').default['pixup']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/webhook_controller').default['pixup']>>>
    }
  }
  'auth.register': {
    methods: ["POST"]
    pattern: '/api/v1/auth/register'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['register']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['register']>>>
    }
  }
  'auth.login': {
    methods: ["POST"]
    pattern: '/api/v1/auth/login'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['login']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['login']>>>
    }
  }
  'auth.logout': {
    methods: ["POST"]
    pattern: '/api/v1/auth/logout'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['logout']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['logout']>>>
    }
  }
  'auth.me': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/auth/me'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['me']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['me']>>>
    }
  }
  'bingo.current_round': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/bingo/round/current'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/bingo_controller').default['currentRound']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/bingo_controller').default['currentRound']>>>
    }
  }
  'bingo.round_participants': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/bingo/round/participants'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/bingo_controller').default['roundParticipants']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/bingo_controller').default['roundParticipants']>>>
    }
  }
  'bingo.show_round': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/bingo/round/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/bingo_controller').default['showRound']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/bingo_controller').default['showRound']>>>
    }
  }
  'bingo.my_cards': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/bingo/my-cards'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/bingo_controller').default['myCards']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/bingo_controller').default['myCards']>>>
    }
  }
  'bingo.buy_cards': {
    methods: ["POST"]
    pattern: '/api/v1/bingo/buy-cards'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/bingo_controller').default['buyCards']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/bingo_controller').default['buyCards']>>>
    }
  }
  'bingo.prize_history': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/bingo/prizes/history'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/bingo_controller').default['prizeHistory']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/bingo_controller').default['prizeHistory']>>>
    }
  }
  'profile.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/profile'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['show']>>>
    }
  }
  'profile.update': {
    methods: ["PUT"]
    pattern: '/api/v1/profile'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['update']>>>
    }
  }
  'profile.transactions': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/profile/transactions'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['transactions']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['transactions']>>>
    }
  }
  'profile.affiliate_summary': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/profile/affiliate/summary'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['affiliateSummary']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['affiliateSummary']>>>
    }
  }
  'profile.withdraw': {
    methods: ["POST"]
    pattern: '/api/v1/profile/withdraw'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['withdraw']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['withdraw']>>>
    }
  }
  'profile.deposit': {
    methods: ["POST"]
    pattern: '/api/v1/profile/deposit'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['deposit']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['deposit']>>>
    }
  }
  'profile.check_deposit': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/profile/deposit/:transactionId/status'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { transactionId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['checkDeposit']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['checkDeposit']>>>
    }
  }
}
