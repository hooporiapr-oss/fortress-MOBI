# probe <label>: run every legacy call as anon, signed-in non-admin, signed-in admin; print outcome per call
P="psql -h /tmp/f4/pg -p 55432 -U postgres -d sectest -qtA -v ON_ERROR_STOP=0"
calls=(
 "select count(*) from billing_queue()"
 "select json_array_length(bw_codes_list())"
 "select json_array_length(bw_links())"
 "select json_array_length(bw_entry_list('cup'))"
 "select count(*) from bw_requests_pending()"
 "select bw_code_off('22222222-2222-2222-2222-222222222223')->>'ok'"
 "select bw_entry_drop('00000000-0000-0000-0000-000000000000')->>'ok'"
 "select bw_link_team('Team Z','11111111-1111-1111-1111-111111111111')->>'ok'"
 "select bw_unlink_team('Team Z')->>'ok'"
 "select cancel_game('00000000-0000-0000-0000-000000000000')->>'reason'"
 "select count(*) from payouts"
 "select count(*) from bm_coupon_states"
 "select count(*) from bm_offers")
for who in anon nonadmin admin; do
 case $who in anon) pre="set role anon;";; nonadmin) pre="set request.jwt.claims='{\"email\":\"someone@x.test\"}'; set role authenticated;";; admin) pre="set request.jwt.claims='{\"email\":\"OWNER@example.test\"}'; set role authenticated;";; esac
 line="$1 $who:"
 for c in "${calls[@]}"; do r=$($P -c "begin; $pre $c; rollback;" 2>&1 | grep -v '^$' | tail -1); case "$r" in *"permission denied"*) r=DENIED;; *"not authorized"*) r=NOTADMIN;; esac; line="$line ${r:0:12} |"; done
 echo "$line"
done
