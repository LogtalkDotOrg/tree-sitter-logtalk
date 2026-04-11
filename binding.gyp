{
  "targets": [
    {
      "target_name": "tree_sitter_logtalk_binding",
      "dependencies": [
        "<!(node -p \"require('node-addon-api').targets\"):node_addon_api_except"
      ],
      "include_dirs": [
        "grammars/logtalk/src"
      ],
      "sources": [
        "bindings/node/binding.cc",
        "grammars/logtalk/src/parser.c"
      ],
      "variables": {
        "has_scanner": "<!(node -p \"fs.existsSync('grammars/logtalk/src/scanner.c')\")"
      },
      "conditions": [
        ["has_scanner=='true'", {
          "sources+": ["grammars/logtalk/src/scanner.c"]
        }],
        ["OS!='win'", {
          "cflags_c": [
            "-std=c11"
          ]
        }, {
          "cflags_c": [
            "/std:c11",
            "/utf-8"
          ]
        }]
      ]
    }
  ]
}